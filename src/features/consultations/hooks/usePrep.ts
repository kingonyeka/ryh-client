'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { getPrep, tickPrepTask } from '../api';
import type { VisitPrep } from '../schemas';
import { BOOKINGS_QUERY_KEY } from './useBookings';

/** Under the booking's key, so a change to the booking refreshes its prep too. */
export const prepQueryKey = (bookingId: string) => [...BOOKINGS_QUERY_KEY, bookingId, 'prep'];

/** GET /bookings/:id/prep (C·A4). */
export function usePrep(bookingId: string) {
  return useQuery({ queryKey: prepQueryKey(bookingId), queryFn: () => getPrep(bookingId) });
}

type TickInput = { taskId: string; done: boolean };

function withTick(view: VisitPrep, { taskId, done }: TickInput): VisitPrep {
  if (!view.prep) return view;
  const tasks = view.prep.tasks.map((task) =>
    task.id === taskId
      ? { ...task, done, progress: { ...task.progress, done: done ? 1 : 0 } }
      : task,
  );
  return { ...view, prep: { ...view.prep, tasks, done: tasks.filter((task) => task.done).length } };
}

/** Tick a check-in: it shows at once, and goes back if the save fails. */
export function useTickPrepTask(bookingId: string) {
  const queryClient = useQueryClient();
  const key = prepQueryKey(bookingId);
  return useMutation({
    mutationFn: ({ taskId, done }: TickInput) => tickPrepTask(bookingId, taskId, done),
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey: key });
      const before = queryClient.getQueryData<VisitPrep>(key);
      if (before) queryClient.setQueryData(key, withTick(before, input));
      return { before };
    },
    onError: (_error, _input, context) => {
      if (context?.before) queryClient.setQueryData(key, context.before);
    },
    onSuccess: (view) => queryClient.setQueryData(key, view),
  });
}
