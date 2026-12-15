'use client';

import { useQuery } from '@tanstack/react-query';

import { getLatestAssessment } from '../api';
import { LATEST_ASSESSMENT_QUERY_KEY } from '../query-keys';

/** The member's latest submitted assessment; null when they haven't taken one. */
export function useLatestAssessment(isEnabled = true) {
  return useQuery({
    queryKey: LATEST_ASSESSMENT_QUERY_KEY,
    queryFn: getLatestAssessment,
    enabled: isEnabled,
  });
}
