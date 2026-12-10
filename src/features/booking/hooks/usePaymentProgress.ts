'use client';

import { useQuery } from '@tanstack/react-query';
import { useRef } from 'react';

import { getOrder, syncOrder, type Order } from '@/features/checkout';

import { getBooking } from '../api';
import { bookingQueryKey } from './useBookingData';

// The webhook usually lands within seconds (references/api-reference.md → Payments).
export const POLL_INTERVAL_MS = 2000;
const PAID_STATUSES = new Set(['active', 'paid']);
/** A paid booking stays held (or briefly expired) until the consultation service confirms it. */
const WAITING_BOOKING_STATUSES = new Set(['held', 'expired']);

export type PaymentPhase =
  'confirming' | 'reserving' | 'confirmed' | 'declined' | 'expired' | 'conflict' | 'error';

/** Where the order stands: paid, failed (declined), abandoned (expired), or still waiting. */
export function orderOutcome(order: Order) {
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

/**
 * 13b: asks the provider once (`sync`), then polls the order until it's paid, then the booking
 * until it's confirmed.
 */
export function usePaymentProgress(orderId: string | undefined) {
  const hasSynced = useRef(false);
  const order = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => {
      // istanbul ignore next -- `enabled` waits for the order id.
      if (!orderId) throw new Error('No order to check.');
      if (hasSynced.current) return getOrder(orderId);
      hasSynced.current = true;
      return syncOrder(orderId);
    },
    enabled: Boolean(orderId),
    retry: false,
    refetchInterval: (query) =>
      query.state.data && orderOutcome(query.state.data) === 'waiting' ? POLL_INTERVAL_MS : false,
  });

  const outcome = order.data ? orderOutcome(order.data) : undefined;
  const bookingId = order.data ? bookingIdOf(order.data) : undefined;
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

  let phase: PaymentPhase = 'confirming';
  if (order.isError) phase = 'error';
  else if (outcome === 'declined' || outcome === 'expired') phase = outcome;
  else if (outcome === 'paid') {
    const status = booking.data?.status;
    phase = status === 'confirmed' ? 'confirmed' : status === 'conflict' ? 'conflict' : 'reserving';
  }

  return { order, booking, bookingId, phase };
}
