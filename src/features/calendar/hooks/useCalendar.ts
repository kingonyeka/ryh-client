'use client';

import { useMemo } from 'react';

import { useBookings } from '@/features/consultations';
import { useCoachingMe, useProgramDates } from '@/features/enrollment';

import { calendarEvents } from '../events';

/**
 * Consultations and the program's dates in one list (the API has no joint calendar). If one of
 * them fails the other still shows, and `hasFailed` says something is missing.
 */
export function useCalendar(isEnabled: boolean) {
  const bookings = useBookings(isEnabled);
  const coaching = useCoachingMe({ isEnabled });
  const enrolmentId = coaching.data?.currentEnrolmentId ?? undefined;
  const dates = useProgramDates(enrolmentId);

  const queries = [bookings, coaching, dates];
  const failed = queries.filter((query) => query.isLoadingError);
  return {
    events: useMemo(() => calendarEvents(bookings.data, dates.data), [bookings.data, dates.data]),
    isInProgram: Boolean(enrolmentId),
    // isLoading, not isPending: the program's dates are never asked for outside it.
    isLoading: !isEnabled || queries.some((query) => query.isLoading),
    hasFailed: failed.length > 0,
    isRetrying: failed.some((query) => query.isFetching),
    retry: () => failed.forEach((query) => void query.refetch()),
  };
}
