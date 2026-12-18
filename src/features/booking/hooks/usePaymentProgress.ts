'use client';

import { useQuery } from '@tanstack/react-query';
import { useRef } from 'react';

import { getOrder, syncOrder, type Order } from '@/features/checkout';
import { getCoachingMe } from '@/features/enrollment';
import { retryTemporary } from '@/lib/retry';

import { getBooking } from '../api';
import { bookingQueryKey } from './useBookingData';

// The webhook usually lands within seconds (references/api-reference.md → Payments).
export const POLL_INTERVAL_MS = 2000;
// Once the first payment is in, the order never goes back to "unpaid" (overdue: a later one is late).
const PAID_STATUSES = new Set(['active', 'overdue', 'paid', 'refunded']);
/** A paid booking stays held (or briefly expired) until the consultation service confirms it. */
const WAITING_BOOKING_STATUSES = new Set(['held', 'expired']);

export type PaymentPhase =
  'confirming' | 'reserving' | 'confirmed' | 'declined' | 'expired' | 'conflict' | 'error';

/** Where the order stands: paid, failed (declined), abandoned (expired), or still waiting. */
export function orderOutcome(order: Order) {
  // A later payment of a plan: the order is already active, so only the open payment says.
  if (order.payments.length > 0 && order.pendingPayment) return 'waiting';
  if (PAID_STATUSES.has(order.status)) return 'paid';
  if (order.status === 'cancelled') return 'expired';
  // A failed payment leaves nothing pending and nothing paid.
  if (!order.pendingPayment && order.payments.length === 0) return 'declined';
  return 'waiting';
}

/** The booking a consultation order pays for (its line's `metadata.bookingId`). */
export function bookingIdOf(order: Order) {
  for (const line of order.lines) {
    const id = line.metadata?.bookingId;
    if (typeof id === 'string') return id;
  }
  return undefined;
}

/** The 12-week program's place a program order pays for (its line's hold and cohort). */
export function programPlaceOf(order: Order) {
  for (const line of order.lines) {
    const holdId = line.metadata?.coachingHoldId;
    const cohortId = line.metadata?.cohortId;
    if (typeof holdId === 'string' && typeof cohortId === 'string') return { holdId, cohortId };
  }
  return undefined;
}

/**
 * 13b: asks the provider once (`sync`), then polls the order until it's paid, then the booking
 * until it's confirmed (or, for the program, `coaching/me` until the place shows).
 */
export function usePaymentProgress(orderId: string | undefined) {
  const hasSynced = useRef(false);
  const order = useQuery({
    queryKey: ['order', orderId],
    queryFn: async () => {
      // istanbul ignore next -- `enabled` waits for the order id.
      if (!orderId) throw new Error('No order to check.');
      if (hasSynced.current) return getOrder(orderId);
      const synced = await syncOrder(orderId);
      hasSynced.current = true;
      return synced;
    },
    enabled: Boolean(orderId),
    // "We couldn't find your payment" must never mean "the service was still starting".
    retry: retryTemporary,
    refetchInterval: (query) =>
      query.state.data && orderOutcome(query.state.data) === 'waiting' ? POLL_INTERVAL_MS : false,
  });

  const outcome = order.data ? orderOutcome(order.data) : undefined;
  const bookingId = order.data ? bookingIdOf(order.data) : undefined;
  const place = order.data ? programPlaceOf(order.data) : undefined;
  const isPaid = outcome === 'paid';
  const me = useQuery({
    queryKey: ['coaching', 'me'],
    queryFn: getCoachingMe,
    enabled: Boolean(place) && isPaid,
    retry: false,
    refetchInterval: (query) =>
      query.state.data?.enrolments.some((e) => e.cohort.id === place?.cohortId)
        ? false
        : POLL_INTERVAL_MS,
  });
  const booking = useQuery({
    queryKey: bookingQueryKey(bookingId ?? ''),
    queryFn: () => getBooking(bookingId ?? ''),
    enabled: Boolean(bookingId),
    retry: false,
    refetchInterval: (query) =>
      outcome === 'paid' && WAITING_BOOKING_STATUSES.has(query.state.data?.status ?? 'held')
        ? POLL_INTERVAL_MS
        : false,
  });

  // A plan's later payment, or something that isn't a booking or the program: nothing to reserve.
  const hasNothingToReserve =
    order.data !== undefined && (order.data.payments.length > 1 || (!place && !bookingId));

  let phase: PaymentPhase = 'confirming';
  if (order.isError) phase = 'error';
  else if (outcome === 'declined' || outcome === 'expired') phase = outcome;
  else if (isPaid && hasNothingToReserve) phase = 'confirmed';
  else if (isPaid && place) {
    const isIn = me.data?.enrolments.some((e) => e.cohort.id === place.cohortId);
    phase = isIn ? 'confirmed' : 'reserving';
  } else if (isPaid) {
    const status = booking.data?.status;
    phase = status === 'confirmed' ? 'confirmed' : status === 'conflict' ? 'conflict' : 'reserving';
  }

  return { order, booking, bookingId, place, phase };
}
