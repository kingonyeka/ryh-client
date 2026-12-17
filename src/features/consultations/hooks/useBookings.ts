'use client';

import { useQuery } from '@tanstack/react-query';

import { retryTemporary } from '@/lib/retry';

import { getBookings, getMemberBooking } from '../api';

export const BOOKINGS_QUERY_KEY = ['bookings'] as const;

/** The member's upcoming and past consultations; pass false until they're known to be signed in. */
export function useBookings(isEnabled = true) {
  return useQuery({ queryKey: BOOKINGS_QUERY_KEY, queryFn: getBookings, enabled: isEnabled });
}

/** One of them. Under the same key, so a change to a booking refreshes both. */
export function useMemberBooking(id: string, isEnabled = true) {
  return useQuery({
    queryKey: [...BOOKINGS_QUERY_KEY, id],
    queryFn: () => getMemberBooking(id),
    enabled: isEnabled,
    // A missing or foreign booking won't change on a retry.
    retry: retryTemporary,
  });
}
