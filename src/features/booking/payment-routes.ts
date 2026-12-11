import type { Order } from '@/features/checkout';
import { ENROLL_ROUTES } from '@/features/enrollment';

import { bookingIdOf, programPlaceOf } from './hooks/usePaymentProgress';
import { BOOKING_PARAM, BOOKING_ROUTES, DECLINED_PARAM, ORDER_PARAM } from './links';

type Outcome = 'paid' | 'declined' | 'back';

/**
 * Where an order goes after the provider: a booking's or the program's own pages. `paid` → the
 * confirmation; `declined` → the payment page with Retry (50); `back` → the payment page as it was.
 * Null when the order pays for neither.
 */
export function pageAfterPayment(order: Order, outcome: Outcome) {
  const place = programPlaceOf(order);
  if (place) {
    if (outcome === 'paid') return `${ENROLL_ROUTES.confirmed}?${ORDER_PARAM}=${order.id}`;
    const params = new URLSearchParams({
      hold: place.holdId,
      plan: String(order.installmentCount ?? 1),
    });
    if (outcome === 'declined') {
      params.set(ORDER_PARAM, order.id);
      params.set(DECLINED_PARAM, '1');
    }
    return `${ENROLL_ROUTES.payment}?${params.toString()}`;
  }
  const bookingId = bookingIdOf(order);
  if (!bookingId) return null;
  if (outcome === 'paid') return `${BOOKING_ROUTES.confirmed}?${BOOKING_PARAM}=${bookingId}`;
  const params = new URLSearchParams({ [BOOKING_PARAM]: bookingId });
  if (outcome === 'declined') {
    params.set(ORDER_PARAM, order.id);
    params.set(DECLINED_PARAM, '1');
  }
  return `${BOOKING_ROUTES.payment}?${params.toString()}`;
}
