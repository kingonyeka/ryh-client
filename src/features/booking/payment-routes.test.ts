import { makeOrder } from '@/features/checkout/test-data';

import { pageAfterPayment } from './payment-routes';
import { TEST_BOOKING_ID } from './test-data';

const PROGRAM = makeOrder({
  installmentCount: 3,
  lines: [
    {
      name: '12-Week Metabolic Reset',
      kind: 'program',
      metadata: { coachingHoldId: 'hold-1', cohortId: 'co1' },
    },
  ],
});

describe('pageAfterPayment', () => {
  it('sends a booking to its confirmation or back to its payment page', () => {
    const booking = makeOrder();
    expect(pageAfterPayment(booking, 'paid')).toBe(`/book/confirmed?booking=${TEST_BOOKING_ID}`);
    expect(pageAfterPayment(booking, 'declined')).toBe(
      `/book/payment?booking=${TEST_BOOKING_ID}&order=order-1&declined=1`,
    );
    expect(pageAfterPayment(booking, 'back')).toBe(`/book/payment?booking=${TEST_BOOKING_ID}`);
  });

  it('sends the program to "You\'re in" or back to S4 with its plan', () => {
    expect(pageAfterPayment(PROGRAM, 'paid')).toBe('/enroll/confirmed?order=order-1');
    expect(pageAfterPayment(PROGRAM, 'declined')).toBe(
      '/enroll/payment?hold=hold-1&plan=3&order=order-1&declined=1',
    );
    expect(pageAfterPayment(PROGRAM, 'back')).toBe('/enroll/payment?hold=hold-1&plan=3');
  });

  it('has nowhere to send an order for anything else', () => {
    expect(
      pageAfterPayment(makeOrder({ lines: [{ name: 'Course', kind: 'video' }] }), 'paid'),
    ).toBeNull();
  });
});
