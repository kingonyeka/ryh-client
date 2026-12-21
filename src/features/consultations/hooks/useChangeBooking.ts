'use client';

import { useMutation, useQueryClient, type QueryClient } from '@tanstack/react-query';

import { cancelBooking, rescheduleBooking } from '../api';
import type { BookingList, MemberBooking } from '../schemas';
import { BOOKINGS_QUERY_KEY } from './useBookings';

const byStart = (a: MemberBooking, b: MemberBooking) => a.startsAt.localeCompare(b.startsAt);

/** The list with the changed booking in its new place: soonest first, a cancelled one in the past. */
export function withChanged(list: BookingList, changed: MemberBooking): BookingList {
  const others = (items: MemberBooking[]) => items.filter((item) => item.id !== changed.id);
  if (changed.status === 'cancelled') {
    return { upcoming: others(list.upcoming), past: [changed, ...others(list.past)] };
  }
  return { upcoming: [...others(list.upcoming), changed].sort(byStart), past: others(list.past) };
}

/**
 * Every screen that shows this booking gets the API's answer at once: the consultations list,
 * Home, My calendar and its own page share these keys. Then everything that holds it is marked
 * out of date, so the next screen checks with the API too. Before this, a screen showed the old
 * time until the API answered again, which on a slow start took seconds (newest fixes).
 */
async function applyChange(queryClient: QueryClient, changed: MemberBooking) {
  queryClient.setQueryData([...BOOKINGS_QUERY_KEY, changed.id], changed);
  queryClient.setQueryData<BookingList>(BOOKINGS_QUERY_KEY, (list) =>
    list ? withChanged(list, changed) : list,
  );
  await Promise.all(
    [
      BOOKINGS_QUERY_KEY,
      ['booking', changed.id],
      ['visit', changed.id],
      ['intake', changed.id],
      ['availability'],
    ].map((queryKey) => queryClient.invalidateQueries({ queryKey, refetchType: 'none' })),
  );
}

/** A refusal means what's loaded is out of date, such as the free times. */
function useMarkStale() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all(
      [BOOKINGS_QUERY_KEY, ['availability']].map((queryKey) =>
        queryClient.invalidateQueries({ queryKey, refetchType: 'none' }),
      ),
    );
}

type MoveOptions = { onMoved: () => void; onRefused: (error: Error, startsAt: string) => void };

export function useRescheduleBooking(id: string, { onMoved, onRefused }: MoveOptions) {
  const queryClient = useQueryClient();
  const markStale = useMarkStale();
  return useMutation({
    mutationFn: (startsAt: string) => rescheduleBooking(id, startsAt),
    onSuccess: async (moved) => {
      await applyChange(queryClient, moved);
      onMoved();
    },
    onError: async (error, startsAt) => {
      await markStale();
      onRefused(error, startsAt);
    },
  });
}

export function useCancelBooking(id: string, onCancelled: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (reason: string | undefined) => cancelBooking(id, reason),
    onSuccess: async (cancelled) => {
      await applyChange(queryClient, cancelled);
      onCancelled();
    },
  });
}
