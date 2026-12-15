'use client';

import { useMutation } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';

import { ApiError } from '@/lib/api-client';
import { openExternalPage } from '@/lib/navigate';

import type { EmbeddedPayment } from '../components/StripeCheckout';
import type { Payment } from '../schemas';

/** 409: the same request (same key) is still being processed; asking again is safe. */
const STILL_PROCESSING = 409;
const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 1000;

/** The payment can't be opened: no page to go to and no card form to show. */
export class PaymentNotOpenableError extends Error {
  constructor() {
    super('The payment has no checkout page or card form.');
    this.name = 'PaymentNotOpenableError';
  }
}

/**
 * Starts a payment (`POST /checkout`, or a retry of an installment) and opens it: Paystack and the
 * test page are a redirect; Stripe shows its form on our page (`embedded`). One idempotency key
 * per intent: reused until the API answers, then a later click (e.g. after coming back) gets its own.
 */
export function usePayment(start: (idempotencyKey: string) => Promise<Payment>) {
  const idempotencyKey = useRef<string | null>(null);
  const [embedded, setEmbedded] = useState<EmbeddedPayment | null>(null);
  const [isLeaving, setIsLeaving] = useState(false);

  // Coming back with the browser's Back button can restore this page exactly as it was left
  // (the back-forward cache), button still spinning. Then it's ready to try again.
  useEffect(() => {
    function handlePageShow(event: PageTransitionEvent) {
      if (event.persisted) setIsLeaving(false);
    }
    window.addEventListener('pageshow', handlePageShow);
    return () => window.removeEventListener('pageshow', handlePageShow);
  }, []);
  const mutation = useMutation({
    mutationFn: async () => {
      idempotencyKey.current ??= crypto.randomUUID();
      const payment = await start(idempotencyKey.current);
      idempotencyKey.current = null;
      if (payment.mode === 'redirect' && payment.checkoutUrl) {
        // The button stays busy while the browser leaves for the provider's page.
        setIsLeaving(true);
        openExternalPage(payment.checkoutUrl);
        return payment;
      }
      if (payment.mode === 'embedded' && payment.clientSecret && payment.publishableKey) {
        setEmbedded({ clientSecret: payment.clientSecret, publishableKey: payment.publishableKey });
        return payment;
      }
      throw new PaymentNotOpenableError();
    },
    retry: (failureCount, error) =>
      error instanceof ApiError && error.status === STILL_PROCESSING && failureCount < MAX_RETRIES,
    retryDelay: RETRY_DELAY_MS,
  });
  return { ...mutation, embedded, isBusy: mutation.isPending || isLeaving };
}
