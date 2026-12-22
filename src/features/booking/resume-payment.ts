import { cancelOrder, type Order } from '@/features/checkout';
import { getErrorCode } from '@/lib/api-client';

import { getBooking, holdBooking, saveBookingDetails } from './api';
import { SLOT_TAKEN } from './hooks/useHoldTime';
import { bookingIdOf } from './hooks/usePaymentProgress';
import { BOOKING_PARAM, BOOKING_ROUTES, TYPE_PARAM } from './links';
import { orderHref, pageAfterPayment } from './payment-routes';
import { VISIT_TYPES, type Booking, type VisitType } from './schemas';

const isVisitType = (key: string): key is VisitType =>
  (VISIT_TYPES as readonly string[]).includes(key);

/** A first payment that was started and never finished ("Not paid yet"). */
export function isUnfinished(order: Order) {
  return order.status === 'pending_payment' && order.payments.length === 0;
}

/** "Strategy Consultation", "12-Week Metabolic Reset", or the lines together. */
export function orderTitle(order: Order) {
  return order.lines.map((line) => line.name).join(', ');
}

function isStillHeld(booking: Booking, now: number) {
  if (booking.status !== 'held') return false;
  const ends = booking.hold?.expiresAt ? Date.parse(booking.hold.expiresAt) : Number.NaN;
  return Number.isNaN(ends) || ends > now;
}

const timePickerHref = (booking: Booking) =>
  `${BOOKING_ROUTES.time}?${TYPE_PARAM}=${encodeURIComponent(booking.visitType.key)}`;

/**
 * Holds the same time again for a booking whose hold ran out (flow decision: "same time if free"),
 * with the details they gave, and says where to go: the payment page, or "Your details" when
 * something is missing. Taken meanwhile → the time picker for the same consultation.
 */
export async function holdSameTimeAgain(booking: Booking, timeZone?: string) {
  const visitType = booking.visitType.key;
  // Only Fit and Strategy can be booked by the member; anything else starts over.
  if (!isVisitType(visitType)) return timePickerHref(booking);
  try {
    const { booking: held } = await holdBooking({
      visitType,
      startsAt: booking.startsAt,
      timeZone,
    });
    const { fullName, email, phone } = booking.details;
    if (fullName && email && phone) {
      const ready = await saveBookingDetails(held.id, { fullName, email, phone, timeZone });
      if (ready.detailsComplete) {
        return `${BOOKING_ROUTES.payment}?${BOOKING_PARAM}=${encodeURIComponent(held.id)}`;
      }
    }
    return `${BOOKING_ROUTES.details}?${BOOKING_PARAM}=${encodeURIComponent(held.id)}`;
  } catch (error) {
    if (getErrorCode(error) === SLOT_TAKEN) return timePickerHref(booking);
    throw error;
  }
}

/**
 * Where "Resume payment" goes. A booking still held carries on with the same order (its credit is
 * set aside for it). One whose hold ran out gives up the old order and holds the same time again.
 * The program and courses carry on with their own payment pages, which handle a lost place.
 */
export async function resumePayment(order: Order, now: number, timeZone?: string) {
  const bookingId = bookingIdOf(order);
  if (bookingId) {
    const booking = await getBooking(bookingId);
    if (!isStillHeld(booking, now)) {
      // The old order keeps the member's credit until it's cancelled; a failure here isn't theirs.
      await cancelOrder(order.id).catch(() => undefined);
      return holdSameTimeAgain(booking, timeZone);
    }
  }
  return pageAfterPayment(order, 'back') ?? orderHref(order.id);
}
