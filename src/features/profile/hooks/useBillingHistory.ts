'use client';

import { useQuery } from '@tanstack/react-query';

import { useAccount } from '@/hooks/useAccount';

import { getOrders } from '../api';
import { toBillingRecords } from '../billing-records';

export const BILLING_HISTORY_QUERY_KEY = ['orders'] as const;

/** PY·01's rows, once the account has loaded (the orders need the member's token). */
export function useBillingHistory() {
  const { data: account } = useAccount();
  return useQuery({
    queryKey: BILLING_HISTORY_QUERY_KEY,
    queryFn: async () => toBillingRecords((await getOrders()).orders),
    enabled: Boolean(account),
  });
}
