'use client';

import { useQuery } from '@tanstack/react-query';

import { useAccount } from '@/hooks/useAccount';

import { getBillingHistory } from '../api';

export const BILLING_HISTORY_QUERY_KEY = ['billing-history'] as const;

/** PY·01's rows. Waits for the signed-in account, as the real request will need it. */
export function useBillingHistory() {
  const { data: account } = useAccount();
  return useQuery({
    queryKey: BILLING_HISTORY_QUERY_KEY,
    queryFn: getBillingHistory,
    enabled: Boolean(account),
  });
}
