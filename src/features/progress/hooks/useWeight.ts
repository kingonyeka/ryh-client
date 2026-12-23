'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  deleteWeightEntry,
  editWeightEntry,
  getWeight,
  getWeightEntries,
  logWeight,
  type EntryBody,
  type EntryPatch,
  type EntryRange,
} from '../api';

/** Every weight query starts with this, so one invalidation refreshes them all. */
export const WEIGHT_QUERY_KEY = ['weight'] as const;

/** GET /weight: the journey's summary (WJ·01, Home's card). */
export function useWeight(isEnabled = true) {
  return useQuery({ queryKey: WEIGHT_QUERY_KEY, queryFn: getWeight, enabled: isEnabled });
}

/** GET /weight/entries, for the chart, the Logged page and All entries. */
export function useWeightEntries(range: EntryRange = {}, isEnabled = true) {
  return useQuery({
    queryKey: [...WEIGHT_QUERY_KEY, 'entries', range.from ?? null, range.to ?? null],
    queryFn: () => getWeightEntries(range),
    enabled: isEnabled,
  });
}

function useRefreshWeight() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: WEIGHT_QUERY_KEY });
}

type LogInput = { body: EntryBody; confirmed?: boolean; idempotencyKey: string };

/** POST /weight/entries. The drawer keeps one key per opening and reuses it on every retry. */
export function useLogWeight() {
  const refresh = useRefreshWeight();
  return useMutation({
    mutationFn: ({ body, confirmed, idempotencyKey }: LogInput) =>
      logWeight({ ...body, ...(confirmed ? { confirmed } : {}) }, idempotencyKey),
    onSuccess: refresh,
  });
}

export function useEditWeightEntry() {
  const refresh = useRefreshWeight();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: EntryPatch }) => editWeightEntry(id, body),
    onSuccess: refresh,
  });
}

export function useDeleteWeightEntry() {
  const refresh = useRefreshWeight();
  return useMutation({ mutationFn: deleteWeightEntry, onSuccess: refresh });
}
