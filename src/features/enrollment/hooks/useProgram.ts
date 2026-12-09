'use client';

import { useQuery } from '@tanstack/react-query';

import { getProgram } from '../api';

const PROGRAM_STALE_MS = 5 * 60 * 1000;

export const PROGRAM_QUERY_KEY = ['coaching-program'] as const;

export function useProgram() {
  return useQuery({
    queryKey: PROGRAM_QUERY_KEY,
    queryFn: getProgram,
    staleTime: PROGRAM_STALE_MS,
  });
}
