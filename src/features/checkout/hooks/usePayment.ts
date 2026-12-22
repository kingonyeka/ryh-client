'use client';

import { useMutation } from '@tanstack/react-query';
import { useRef, useState } from 'react';

import { ApiError } from '@/lib/api-client';

import type { EmbeddedPayment } from '../components/StripeCheckout';
import type { Payment } from '../schemas';

/** 409: the same request (same key) is still being processed; asking again is safe. */
const STILL_PROCESSING = 409;
const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 1000;

/** The payment can't be opened: the API didn't give a Stripe card form to show. */
export class PaymentNotOpenableError extends Error {
  constructor() {
    super('The payment has no Stripe card form.');
    this.name = 'PaymentNotOpenableError';
  }
}

/**
 * Starts a payment (`POST /checkout`, or a retry of an installment) and shows Stripe's card form
 * on our page. Everything is paid through Stripe (user, 2026-12-21): any other answer (another
 * provider's page) is refused rather than followed. One idempotency key per intent: reused until
 * the API answers, then a later click gets its own.
 */
export function usePayment(start: (idempotencyKey: string) => Promise<Payment>) {
  const idempotencyKey = useRef<string | null>(null);
  const [embedded, setEmbedded] = useState<EmbeddedPayment | null>(null);

  const mutation = useMutation({
    mutationFn: async () => {
      idempotencyKey.current ??= crypto.randomUUID();
      const payment = await start(idempotencyKey.current);
      idempotencyKey.current = null;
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
  return { ...mutation, embedded, isBusy: mutation.isPending };
}
