import { ApiError } from '@/lib/api-client';

import { PaymentNotOpenableError } from './hooks/usePayment';
import { paymentErrorMessage } from './payment-errors';

describe('paymentErrorMessage', () => {
  it('explains the API reasons a payment cannot start', () => {
    expect(paymentErrorMessage(new ApiError(502, { code: 'payment_provider_unavailable' }))).toBe(
      "The payment provider didn't answer. Please try again.",
    );
    expect(paymentErrorMessage(new ApiError(401, { code: 'token_outdated' }))).toBe(
      'Please sign in again, then pay.',
    );
  });

  it('says when there was nothing to open, or anything else went wrong', () => {
    expect(paymentErrorMessage(new PaymentNotOpenableError())).toBe(
      "We couldn't open the card form. Please try again, or contact us if it keeps happening.",
    );
    expect(paymentErrorMessage(new TypeError('Failed to fetch'))).toMatch(/^We couldn't start/);
  });
});
