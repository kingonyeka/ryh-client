import { getErrorCode } from '@/lib/api-client';

import { PaymentNotOpenableError } from './hooks/usePayment';

const MESSAGES: Record<string, string> = {
  product_unavailable: "This can't be bought right now. Please contact us.",
  currency_not_supported: 'Payments are switched off right now. Please contact us.',
  payment_provider_unavailable: "The payment provider didn't answer. Please try again.",
  token_outdated: 'Please sign in again, then pay.',
  installment_paid: 'This payment has already gone through.',
  installments_not_allowed:
    'Monthly payments are not available for this. Please go back and pay in full.',
  installment_out_of_order: 'An earlier payment is still due. Please pay that one first.',
  order_not_payable: 'This order was cancelled. Please pick a time again.',
  price_changed: 'The price changed. Please check the summary and try again.',
};

/** Friendly words for a payment that couldn't start. Never the raw error. */
export function paymentErrorMessage(error: unknown) {
  if (error instanceof PaymentNotOpenableError) {
    return "We couldn't open the card form. Please try again, or contact us if it keeps happening.";
  }
  return (
    MESSAGES[getErrorCode(error) ?? ''] ??
    "We couldn't start your payment. Please check your connection and try again."
  );
}

const DISCOUNT_MESSAGES: Record<string, string> = {
  discount_not_found: "We don't recognise that code. Please check it and try again.",
  discount_not_started: "That code isn't active yet.",
  discount_expired: 'That code has expired.',
  discount_used_up: 'That code has been used up.',
  discount_already_used: "You've already used that code.",
  discount_new_patients_only: 'That code is for new patients only.',
  discount_not_applicable: "That code can't be used on this.",
};

/** "Apply" said no: why, in friendly words. */
export function discountErrorMessage(error: unknown) {
  return (
    DISCOUNT_MESSAGES[getErrorCode(error) ?? ''] ??
    "We couldn't check that code. Please check your connection and try again."
  );
}
