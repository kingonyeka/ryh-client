'use client';

import { useQuery } from '@tanstack/react-query';

import { ACCOUNT_QUERY_KEY, getCurrentAccount } from '@/lib/auth';
import { retryTemporary } from '@/lib/retry';

/** The signed-in account (null when signed out), restoring the session after a reload. */
export function useAccount() {
  return useQuery({
    queryKey: ACCOUNT_QUERY_KEY,
    queryFn: getCurrentAccount,
    // Auth answers don't change on a retry; the screen offers its own "Try again".
    retry: retryTemporary,
  });
}
