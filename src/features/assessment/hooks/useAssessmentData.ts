'use client';

import { useQuery } from '@tanstack/react-query';

import { retryTemporary } from '@/lib/retry';

import { getAssessment, getQuestions } from '../api';
import { QUESTIONS_QUERY_KEY, assessmentQueryKey } from '../query-keys';

/** The question list; it only changes with a release, so it's fetched once per visit. */
export function useAssessmentQuestions() {
  return useQuery({ queryKey: QUESTIONS_QUERY_KEY, queryFn: getQuestions, staleTime: Infinity });
}

/** The saved answers and progress, once the session is known. */
export function useAssessment(id: string | undefined, isReady: boolean) {
  return useQuery({
    queryKey: assessmentQueryKey(id ?? ''),
    queryFn: () => getAssessment(id ?? ''),
    enabled: isReady && Boolean(id),
    // A missing or locked assessment won't change on a retry.
    retry: retryTemporary,
  });
}
