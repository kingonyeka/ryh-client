'use client';

import { useQuery } from '@tanstack/react-query';

import { getConsultationTypes } from '../api';

const TYPES_STALE_MS = 5 * 60 * 1000;

export const CONSULTATION_TYPES_QUERY_KEY = ['consultation-types'] as const;

export function useConsultationTypes() {
  return useQuery({
    queryKey: CONSULTATION_TYPES_QUERY_KEY,
    queryFn: getConsultationTypes,
    staleTime: TYPES_STALE_MS,
  });
}
