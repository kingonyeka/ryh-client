'use client';

import { useQuery } from '@tanstack/react-query';

import { getCredits } from '../api';

/** The signed-in member's usable credits. */
export function useCredits(isEnabled = true) {
  return useQuery({ queryKey: ['credits'], queryFn: getCredits, enabled: isEnabled });
}
