'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { cancelBooking, rescheduleBooking } from '../api';
import { BOOKINGS_QUERY_KEY } from './useBookings';

/**
 * Both mark the bookings and free times as out of date without loading them again here: this page
 * is on its way out, and would briefly show the visit as already changed. The next page loads them.
 */
function useMarkChanged() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: BOOKINGS_QUERY_KEY, refetchType: 'none' }),
      queryClient.invalidateQueries({ queryKey: ['availability'], refetchType: 'none' }),
    ]);
}

type MoveOptions = { onMoved: () => void; onRefused: (error: Error, startsAt: string) => void };

export function useRescheduleBooking(id: string, { onMoved, onRefused }: MoveOptions) {
  const markChanged = useMarkChanged();
  return useMutation({
    mutationFn: (startsAt: string) => rescheduleBooking(id, startsAt),
    onSuccess: async () => {
      await markChanged();
      onMoved();
    },
    onError: async (error, startsAt) => {
      // A refusal means what's loaded is out of date, such as the free times.
      await markChanged();
      onRefused(error, startsAt);
    },
  });
}

export function useCancelBooking(id: string, onCancelled: () => void) {
  const markChanged = useMarkChanged();
  return useMutation({
    mutationFn: (reason: string | undefined) => cancelBooking(id, reason),
    onSuccess: async () => {
      await markChanged();
      onCancelled();
    },
  });
}
