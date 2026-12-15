'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { getScreening, submitScreening } from '../api';
import type { Screening } from '../schemas';
import { screeningStatus } from '../screening';

export const SCREENING_QUERY_KEY = ['coaching', 'screening'] as const;

/** The safety check's questions and where the member stands. Members only. */
export function useScreening(isEnabled = true) {
  return useQuery({
    queryKey: SCREENING_QUERY_KEY,
    queryFn: getScreening,
    enabled: isEnabled,
    // Only ever fetched in the browser (it needs the member's token), so reading the clock here
    // can't upset hydration.
    select: (data) => ({ ...data, status: screeningStatus(data.latest, new Date()) }),
  });
}

/** Sends the answers; the new answer becomes the latest, so the status follows at once. */
export function useSubmitScreening() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (answers: Record<string, boolean>) => submitScreening(answers),
    onSuccess: ({ next: _next, ...latest }) => {
      queryClient.setQueryData<Screening>(SCREENING_QUERY_KEY, (current) =>
        current ? { ...current, latest } : current,
      );
    },
  });
}
