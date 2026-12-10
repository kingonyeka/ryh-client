import { getErrorCode } from '@/lib/api-client';

import { PaymentNotOpenableError } from './hooks/usePayment';

const MESSAGES: Record<string, string> = {
  product_unavailable: "This can't be bought in your currency right now. Please contact us.",
  currency_not_supported:
    'Payments in your currency are switched off right now. Please contact us.',
  payment_provider_unavailable: "The payment provider didn't answer. Please try again.",
  token_outdated: 'Please sign in again, then pay.',
  installment_paid: 'This payment has already gone through.',
  order_not_payable: 'This order was cancelled. Please pick a time again.',
};

/** Friendly words for a payment that couldn't start. Never the raw error. */
export function paymentErrorMessage(error: unknown) {
  if (error instanceof PaymentNotOpenableError) {
    return "We couldn't open the payment page. Please try again.";
  }
  return (
    MESSAGES[getErrorCode(error) ?? ''] ??
    "We couldn't start your payment. Please check your connection and try again."
  );
}
