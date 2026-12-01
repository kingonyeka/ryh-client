'use client';

import { useQuery } from '@tanstack/react-query';

import { getCurrentAccount } from '../api';

export const ACCOUNT_QUERY_KEY = ['account', 'me'] as const;

export function useAccount() {
  return useQuery({
    queryKey: ACCOUNT_QUERY_KEY,
    queryFn: getCurrentAccount,
    // Auth answers don't change on a retry; the screen offers its own "Try again".
    retry: false,
  });
}
