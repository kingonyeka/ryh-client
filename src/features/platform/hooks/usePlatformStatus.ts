'use client';

import { useQuery } from '@tanstack/react-query';

import { useAccount } from '@/hooks/useAccount';

import { getPlatformStatus } from '../api';

export const PLATFORM_STATUS_QUERY_KEY = ['platform', 'status'] as const;
/** The API says to load it once when the app starts; a long visit checks again after this. */
const STATUS_STALE_MS = 5 * 60_000;

/**
 * The site's status. Waits for the account check, because members get their own announcements,
 * and asks again after signing in or out.
 */
export function usePlatformStatus() {
  const account = useAccount();
  const viewer = account.data?.id ?? 'visitor';

  return useQuery({
    queryKey: [...PLATFORM_STATUS_QUERY_KEY, viewer],
    queryFn: getPlatformStatus,
    enabled: !account.isPending,
    staleTime: STATUS_STALE_MS,
  });
}
