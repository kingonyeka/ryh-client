'use client';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { LockIcon } from '@/components/ui/icons';
import {
  payInstallment,
  paymentErrorMessage,
  StripeCheckout,
  usePayment,
  type Installment,
} from '@/features/checkout';
import { formatMoney } from '@/lib/format-money';

type PayNowProps = { orderId: string; installment: Installment; currency: string };

/** "Pay $549": Stripe's form opens here, or the provider's page. Both come back to the order. */
export function PayNow({ orderId, installment, currency }: PayNowProps) {
  const payment = usePayment((idempotencyKey) =>
    payInstallment(orderId, installment.number, idempotencyKey),
  );

  return (
    <>
      {payment.isError && (
        <Alert tone="error" title="Your payment didn't start">
          {paymentErrorMessage(payment.error)}
        </Alert>
      )}
      {payment.embedded ? (
        <StripeCheckout {...payment.embedded} />
      ) : (
        <Button
          size="md"
          isFullWidth
          isLoading={payment.isBusy}
          loadingLabel="Opening the payment…"
          onClick={() => payment.mutate()}
        >
          <LockIcon className="size-5" />
          Pay {formatMoney(installment.amount, currency)}
        </Button>
      )}
    </>
  );
}
