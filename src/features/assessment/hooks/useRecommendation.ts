'use client';

import { useQuery } from '@tanstack/react-query';

import { useAccount } from '@/hooks/useAccount';

import { getProfile } from '../api';
import { profileQueryKey } from '../query-keys';
import { PROFILE_HREF } from '../questions';
import { useAssessmentSession } from './useAssessmentSession';
import { useLatestAssessment } from './useLatestAssessment';

/**
 * BK·01 "Recommended for you": the offer this tab's assessment (or the member's latest) points
 * to, and its first reason. Only reads a profile that exists: never submits answers.
 */
export function useRecommendation() {
  const { assessmentId, isReady } = useAssessmentSession();
  const account = useAccount();
  const fromTab = useQuery({
    queryKey: profileQueryKey(assessmentId ?? ''),
    queryFn: () => getProfile(assessmentId ?? ''),
    enabled: isReady && Boolean(assessmentId),
    staleTime: Infinity,
    retry: false,
  });
  const latest = useLatestAssessment(isReady && !assessmentId && Boolean(account.data));
  const primary = (fromTab.data ?? latest.data?.profile)?.recommendation.primary;

  return {
    recommended: primary && { slug: primary.slug, reason: primary.reasons[0] },
    /** "Back to your results": the profile of the assessment taken in this tab. */
    resultsHref: assessmentId ? PROFILE_HREF : undefined,
  };
}
