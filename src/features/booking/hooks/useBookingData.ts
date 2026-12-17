'use client';

import { useQuery } from '@tanstack/react-query';

import { retryTemporary } from '@/lib/retry';

import { getAvailability, getBooking } from '../api';
import type { VisitType } from '../schemas';

export function availabilityQueryKey(visitType: string, from: string, timeZone: string) {
  return ['availability', visitType, from, timeZone] as const;
}

export function bookingQueryKey(id: string) {
  return ['booking', id] as const;
}

/** A week of times; waits until the week's start and the zone are known. */
export function useAvailability(visitType: VisitType, from?: string, timeZone?: string) {
  return useQuery({
    queryKey: availabilityQueryKey(visitType, from ?? '', timeZone ?? ''),
    queryFn: () => getAvailability(visitType, from ?? '', timeZone ?? ''),
    enabled: Boolean(from && timeZone),
  });
}

/** The booking being held or completed; a missing or foreign one won't change on a retry. */
export function useBooking(id: string | undefined) {
  return useQuery({
    queryKey: bookingQueryKey(id ?? ''),
    queryFn: () => getBooking(id ?? ''),
    enabled: Boolean(id),
    retry: retryTemporary,
  });
}
