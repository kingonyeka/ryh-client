'use client';

import { useQuery } from '@tanstack/react-query';

import { checkResetLink } from '../api';

export const RESET_CHECK_QUERY_KEY = 'password-reset';

/**
 * Checks the reset link once when the page opens. No retries or refetches: the answer doesn't
 * change on a retry, and once the password is set the same token is no longer valid.
 */
export function useResetCheck(token: string | undefined) {
  return useQuery({
    queryKey: [RESET_CHECK_QUERY_KEY, token],
    queryFn: () => checkResetLink(token ?? ''),
    enabled: Boolean(token),
    retry: false,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
}
