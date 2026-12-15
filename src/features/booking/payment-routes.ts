import type { Order } from '@/features/checkout';
import { ENROLL_ROUTES } from '@/features/enrollment';

import { bookingIdOf, programPlaceOf } from './hooks/usePaymentProgress';
import { BOOKING_PARAM, BOOKING_ROUTES, DECLINED_PARAM, ORDER_PARAM } from './links';

/** An order's own page, where the later payments of a plan are made (the API's emails link to it). */
export const orderHref = (id: string) => `/orders/${encodeURIComponent(id)}`;

/** More than one payment in, or a state only a later payment can be in. */
const LATER_STATUSES = new Set(['overdue', 'refunded']);

type Outcome = 'paid' | 'declined' | 'back';

/**
 * Where an order goes after the provider: a booking's or the program's own pages. `paid` → the
 * confirmation; `declined` → the payment page with Retry (50); `back` → the payment page, carrying on
 * with the same unpaid order. A plan's second or third payment goes back to the order's own page.
 * Null when the order pays for neither a booking nor the program.
 */
export function pageAfterPayment(order: Order, outcome: Outcome) {
  const paidCount = order.payments.length;
  const isLaterPayment =
    LATER_STATUSES.has(order.status) || paidCount > (outcome === 'paid' ? 1 : 0);
  if (isLaterPayment) {
    return `${orderHref(order.id)}${outcome === 'declined' ? `?${DECLINED_PARAM}=1` : ''}`;
  }

  // The same order carries on: it has the member's credit set aside for it.
  const carryOn = new URLSearchParams();
  if (outcome === 'declined' || order.pendingPayment) carryOn.set(ORDER_PARAM, order.id);
  if (outcome === 'declined') carryOn.set(DECLINED_PARAM, '1');

  const place = programPlaceOf(order);
  if (place) {
    if (outcome === 'paid') return `${ENROLL_ROUTES.confirmed}?${ORDER_PARAM}=${order.id}`;
    const params = new URLSearchParams({
      hold: place.holdId,
      plan: String(order.installmentCount ?? 1),
    });
    carryOn.forEach((value, name) => params.set(name, value));
    return `${ENROLL_ROUTES.payment}?${params.toString()}`;
  }
  const bookingId = bookingIdOf(order);
  if (!bookingId) return null;
  if (outcome === 'paid') return `${BOOKING_ROUTES.confirmed}?${BOOKING_PARAM}=${bookingId}`;
  const params = new URLSearchParams({ [BOOKING_PARAM]: bookingId });
  carryOn.forEach((value, name) => params.set(name, value));
  return `${BOOKING_ROUTES.payment}?${params.toString()}`;
}
