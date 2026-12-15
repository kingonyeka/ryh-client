'use client';

import { useQuery } from '@tanstack/react-query';

import { getBookings } from '../api';

export const BOOKINGS_QUERY_KEY = ['bookings'] as const;

/** The member's upcoming and past consultations; pass false until they're known to be signed in. */
export function useBookings(isEnabled = true) {
  return useQuery({ queryKey: BOOKINGS_QUERY_KEY, queryFn: getBookings, enabled: isEnabled });
}
