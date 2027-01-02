'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';

import { getErrorCode } from '@/lib/api-client';

import { getProfile, submitAssessment } from '../api';
import { ASSESSMENT_ERROR } from '../assessment-errors';
import { assessmentQueryKey, LATEST_ASSESSMENT_QUERY_KEY, profileQueryKey } from '../query-keys';

/** The profile, submitting the answers first if they haven't been (one submit path, slice 4). */
async function loadProfile(id: string) {
  try {
    return await getProfile(id);
  } catch (error) {
    if (getErrorCode(error) !== ASSESSMENT_ERROR.notSubmitted) throw error;
    return submitAssessment(id);
  }
}

export function useProfile(id: string | undefined, isReady: boolean) {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: profileQueryKey(id ?? ''),
    queryFn: async () => {
      const profile = await loadProfile(id ?? '');
      // Submitting changes the assessment's status: the review and questions read it again, and
      // Home stops asking for it.
      void queryClient.invalidateQueries({ queryKey: assessmentQueryKey(id ?? '') });
      void queryClient.invalidateQueries({ queryKey: LATEST_ASSESSMENT_QUERY_KEY });
      return profile;
    },
    enabled: isReady && Boolean(id),
    // Never fetched again on its own, so it never submits twice; answers changed later are
    // re-scored by the API and read on the next visit.
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    retry: false,
  });
}
