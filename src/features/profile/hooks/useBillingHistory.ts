'use client';

import { useQuery } from '@tanstack/react-query';

import { useAccount } from '@/hooks/useAccount';

import { getOrders } from '../api';
import { toBillingRecords, toPaymentsDue } from '../billing-records';
import type { Order } from '../schemas';

export const BILLING_HISTORY_QUERY_KEY = ['orders'] as const;

/** The member's orders, once the account has loaded (they need the member's token). */
function useOrders<T>(select: (orders: Order[]) => T) {
  const { data: account } = useAccount();
  return useQuery({
    queryKey: BILLING_HISTORY_QUERY_KEY,
    queryFn: async () => (await getOrders()).orders,
    enabled: Boolean(account),
    select,
  });
}

/** PY·01's rows: every payment made. */
export function useBillingHistory() {
  return useOrders(toBillingRecords);
}

/** Payments still to make on a plan. */
export function usePaymentsDue() {
  return useOrders(toPaymentsDue);
}
