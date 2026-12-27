'use client';

import { useQuery } from '@tanstack/react-query';
import { useRef } from 'react';

import { retryTemporary } from '@/lib/retry';

import { getOrder, syncOrder } from '../api';
import { orderOutcome } from '../order-outcome';

// The webhook usually lands within seconds (references/api-reference.md → Payments).
export const POLL_INTERVAL_MS = 2000;

/**
 * Back from Stripe: asks the provider once (`sync`), then polls the order until it's paid,
 * declined or given up.
 */
export function useOrderProgress(orderId: string | undefined) {
  const hasSynced = useRef(false);
  return useQuery({
    queryKey: ['order', orderId],
    queryFn: async () => {
      // istanbul ignore next -- `enabled` waits for the order id.
      if (!orderId) throw new Error('No order to check.');
      if (hasSynced.current) return getOrder(orderId);
      const synced = await syncOrder(orderId);
      hasSynced.current = true;
      return synced;
    },
    enabled: Boolean(orderId),
    // "We couldn't find your payment" must never mean "the service was still starting".
    retry: retryTemporary,
    refetchInterval: (query) =>
      query.state.data && orderOutcome(query.state.data) === 'waiting' ? POLL_INTERVAL_MS : false,
  });
}
