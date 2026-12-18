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
    expect(pageAfterPayment(booking, 'back')).toBe(
      `/book/payment?booking=${TEST_BOOKING_ID}&order=order-1`,
    );
    expect(pageAfterPayment({ ...booking, pendingPayment: null }, 'back')).toBe(
      `/book/payment?booking=${TEST_BOOKING_ID}`,
    );
  });

  it('sends the program to "You\'re in" or back to S4 with its plan', () => {
    expect(pageAfterPayment(PROGRAM, 'paid')).toBe('/enroll/confirmed?order=order-1');
    expect(pageAfterPayment(PROGRAM, 'declined')).toBe(
      '/enroll/payment?hold=hold-1&plan=3&order=order-1&declined=1',
    );
    expect(pageAfterPayment(PROGRAM, 'back')).toBe(
      '/enroll/payment?hold=hold-1&plan=3&order=order-1',
    );
  });

  it("sends a plan's later payments to the order's own page", () => {
    const first = { id: 'pay-1', amount: 54_900 };
    const active = { ...PROGRAM, status: 'active', pendingPayment: null, payments: [first] };
    expect(pageAfterPayment(active, 'paid')).toBe('/enroll/confirmed?order=order-1');
    expect(pageAfterPayment(active, 'declined')).toBe('/orders/order-1?declined=1');
    expect(
      pageAfterPayment({ ...active, payments: [first, { id: 'pay-2', amount: 54_900 }] }, 'paid'),
    ).toBe('/orders/order-1');
    expect(pageAfterPayment({ ...active, status: 'overdue' }, 'paid')).toBe('/orders/order-1');
  });

  it('sends a course to "You\'re in" or back to unlocking it', () => {
    const course = makeOrder({
      lines: [{ name: 'Strength at Home', kind: 'course', refId: 'strength-at-home' }],
    });
    expect(pageAfterPayment(course, 'paid')).toBe('/learn/strength-at-home/unlocked?order=order-1');
    expect(pageAfterPayment(course, 'declined')).toBe(
      '/learn/strength-at-home/unlock?order=order-1&declined=1',
    );
    expect(pageAfterPayment({ ...course, pendingPayment: null }, 'back')).toBe(
      '/learn/strength-at-home/unlock',
    );
  });

  it('has nowhere to send an order for anything else', () => {
    expect(
      pageAfterPayment(makeOrder({ lines: [{ name: 'Course', kind: 'video' }] }), 'paid'),
    ).toBeNull();
  });
});
