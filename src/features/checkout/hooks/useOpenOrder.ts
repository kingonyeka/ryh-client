'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect } from 'react';

import { getOrder } from '../api';
import type { Order } from '../schemas';

const UNPAID = 'pending_payment';
const PAID_STATUSES = new Set(['active', 'overdue', 'paid']);
const ORDER_PARAM = 'order';

const orderQueryKey = (orderId: string | undefined) => ['order', orderId] as const;

/**
 * Puts the order just created in the address bar (`?order=`), so a refresh or the Back button
 * carries on with it. Without this, "Pay" would make a second order while the first one still
 * keeps the member's credit, and charge them the full price. The order is kept too: asking for it
 * again would put the page back to loading, and take Stripe's card form off it.
 */
export function useRememberOrder() {
  const queryClient = useQueryClient();
  return useCallback(
    (order: Order) => {
      queryClient.setQueryData(orderQueryKey(order.id), order);
      const url = new URL(window.location.href);
      url.searchParams.set(ORDER_PARAM, order.id);
      window.history.replaceState(null, '', url);
    },
    [queryClient],
  );
}

/**
 * The unpaid order a payment page was left with (`?order=`). Once it's paid, the page moves on to
 * the confirmation instead of offering to pay again; a cancelled one is ignored.
 */
export function useOpenOrder(orderId: string | undefined) {
  const router = useRouter();
  const query = useQuery({
    queryKey: orderQueryKey(orderId),
    queryFn: () => getOrder(orderId ?? ''),
    enabled: Boolean(orderId),
    retry: false,
  });
  const status = query.data?.status;
  const isPaid = status !== undefined && PAID_STATUSES.has(status);

  useEffect(() => {
    if (isPaid && orderId) {
      router.replace(`/checkout/complete?${ORDER_PARAM}=${encodeURIComponent(orderId)}`);
    }
  }, [isPaid, orderId, router]);

  return {
    /** Set when paying should go on with this order. If it can't be read, the API decides. */
    openOrderId: status === UNPAID || query.isError ? orderId : undefined,
    order: status === UNPAID ? query.data : undefined,
    /** Not known yet, or on its way to the confirmation: don't offer to pay. */
    isChecking: Boolean(orderId) && (query.isPending || isPaid),
  };
}
