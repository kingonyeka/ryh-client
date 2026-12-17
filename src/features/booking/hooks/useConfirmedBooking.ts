'use client';

import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';

import { clearGuestSession, getOrder } from '@/features/checkout';
import { retryTemporary } from '@/lib/retry';

import { getBooking } from '../api';
import { bookingQueryKey } from './useBookingData';

/**
 * 14: the confirmed booking and what was paid. Once both have loaded, the guest tokens are cleared
 * (flow decision): they stop being needed, and the answers stay cached for this page.
 */
export function useConfirmedBooking(bookingId: string | undefined) {
  const booking = useQuery({
    queryKey: bookingQueryKey(bookingId ?? ''),
    queryFn: () => getBooking(bookingId ?? ''),
    enabled: Boolean(bookingId),
    retry: retryTemporary,
    staleTime: Infinity,
  });
  const orderId = booking.data?.orderId ?? undefined;
  const order = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => getOrder(orderId ?? ''),
    enabled: Boolean(orderId),
    retry: retryTemporary,
    staleTime: Infinity,
  });

  const isLoaded = Boolean(booking.data) && (!orderId || !order.isPending);
  useEffect(() => {
    if (isLoaded) clearGuestSession();
  }, [isLoaded]);

  return { booking, order };
}
