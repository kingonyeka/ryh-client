'use client';

import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';

import { clearGuestSession, getOrder } from '@/features/checkout';
import { retryTemporary } from '@/lib/retry';

import { getBooking } from '../api';
import { bookingQueryKey } from './useBookingData';

/** Paid, and the consultation service hasn't confirmed the time yet. */
export const CONFIRMING_STATUSES: ReadonlySet<string> = new Set(['held', 'expired']);
/** How often to ask again while it's being confirmed. */
export const CONFIRM_POLL_MS = 3000;

/**
 * 14: the booking and what was paid. A paid booking can still be on its way to `confirmed` (the
 * processing page hands over after a few seconds), so this keeps asking until it is. Once it's
 * settled, the guest tokens are cleared (flow decision): they stop being needed, and the answers stay
 * cached for this page.
 */
export function useConfirmedBooking(bookingId: string | undefined) {
  const booking = useQuery({
    queryKey: bookingQueryKey(bookingId ?? ''),
    queryFn: () => getBooking(bookingId ?? ''),
    enabled: Boolean(bookingId),
    retry: retryTemporary,
    staleTime: Infinity,
    refetchInterval: (query) =>
      CONFIRMING_STATUSES.has(query.state.data?.status ?? '') ? CONFIRM_POLL_MS : false,
  });
  const orderId = booking.data?.orderId ?? undefined;
  const order = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => getOrder(orderId ?? ''),
    enabled: Boolean(orderId),
    retry: retryTemporary,
    staleTime: Infinity,
  });

  // A guest still needs their booking token while it's being confirmed.
  const isSettled = Boolean(booking.data) && !CONFIRMING_STATUSES.has(booking.data?.status ?? '');
  const isLoaded = isSettled && (!orderId || !order.isPending);
  useEffect(() => {
    if (isLoaded) clearGuestSession();
  }, [isLoaded]);

  return { booking, order };
}
