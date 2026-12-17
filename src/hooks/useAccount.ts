'use client';

import { useQuery } from '@tanstack/react-query';

import { ACCOUNT_QUERY_KEY, getCurrentAccount } from '@/lib/auth';
import { retryTemporary } from '@/lib/retry';

import { useIsHydrated } from './useIsHydrated';

/** What the query says before it has an answer. */
const PENDING = {
  data: undefined,
  error: null,
  status: 'pending',
  isPending: true,
  isLoading: true,
  isFetching: true,
  isSuccess: false,
  isError: false,
  isLoadingError: false,
  failureCount: 0,
} as const;

/**
 * The signed-in account (null when signed out), restoring the session after a reload.
 *
 * The header takes over from the server's HTML before the page does, so the answer can already be
 * here when the page's turn comes. The page still reads "pending" for that first render, to match
 * what the server drew.
 */
export function useAccount() {
  const isHydrated = useIsHydrated();
  const account = useQuery({
    queryKey: ACCOUNT_QUERY_KEY,
    queryFn: getCurrentAccount,
    // Auth answers don't change on a retry; the screen offers its own "Try again".
    retry: retryTemporary,
  });
  return isHydrated ? account : ({ ...PENDING, refetch: account.refetch } as typeof account);
}
