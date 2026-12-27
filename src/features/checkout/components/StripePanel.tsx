'use client';

import { useEffect, type ReactNode } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { LockIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import type { usePayment } from '../hooks/usePayment';
import { paymentErrorMessage } from '../payment-errors';
import { CardFormSkeleton, StripeCheckout } from './StripeCheckout';

type StripePanelProps = {
  /** "Payment method" (BC·05) or "Pay securely" (BK·04). */
  title: string;
  payment: ReturnType<typeof usePayment>;
  /** Everything's ready to pay: the form opens by itself. */
  canPay: boolean;
  /** Shown in the form's place when paying isn't possible yet. */
  notReady?: ReactNode;
  /** Under the form: the currency note, "Processed by Stripe". */
  footer?: ReactNode;
  className?: string;
};

/**
 * The card on the payment pages: Stripe's own form, opened as soon as there's something to pay
 * (decision 2, 2026-12-26: Embedded Checkout brings its own fields and Pay button).
 */
export function StripePanel({
  title,
  payment,
  canPay,
  notReady,
  footer,
  className,
}: StripePanelProps) {
  const { isIdle, embedded, mutate } = payment;

  useEffect(() => {
    // One key per intent: a second call while this one runs sends the same key.
    if (canPay && isIdle && !embedded) mutate();
  }, [canPay, isIdle, embedded, mutate]);

  function body() {
    if (payment.isError) {
      return (
        <Alert tone="error" title="Your payment didn't start">
          {paymentErrorMessage(payment.error)}
          <Button
            variant="secondary"
            size="sm"
            className="mt-3 flex"
            onClick={() => payment.mutate()}
          >
            Try again
          </Button>
        </Alert>
      );
    }
    if (embedded) return <StripeCheckout key={embedded.clientSecret} {...embedded} />;
    if (canPay || payment.isBusy) return <CardFormSkeleton />;
    return notReady;
  }

  return (
    <section
      aria-labelledby="pay-title"
      className={cn('rounded-lg border border-border bg-background p-6 md:p-8', className)}
    >
      <h2 id="pay-title" className="text-h3 text-heading">
        {title}
      </h2>
      <p className="mt-4 inline-flex items-center gap-2 rounded-md bg-surface px-3 py-1 text-caption font-semibold text-heading">
        <LockIcon className="size-4" />
        Card form by Stripe · stays on this page
      </p>
      <div className="mt-6">{body()}</div>
      {footer && <div className="mt-6 flex flex-col gap-4">{footer}</div>}
    </section>
  );
}
