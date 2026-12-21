'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

import { cancelOrder, getUnpaidOrders, type Order } from '@/features/checkout';
import { useAccount } from '@/hooks/useAccount';

import { releaseHold } from '../api';
import { isUnfinished, resumePayment } from '../resume-payment';
import { bookingIdOf } from './usePaymentProgress';

/** Under `['orders']`, so anything that refreshes the orders refreshes this too. */
export const UNPAID_ORDERS_QUERY_KEY = ['orders', 'unpaid'] as const;

/** First payments that were started and never finished, newest first (members only). */
export function useUnfinishedPayments() {
  const { data: account } = useAccount();
  return useQuery({
    queryKey: UNPAID_ORDERS_QUERY_KEY,
    queryFn: getUnpaidOrders,
    enabled: Boolean(account),
    select: (orders) => orders.filter(isUnfinished),
  });
}

/** "Resume payment": works out where to carry on (see resumePayment), then goes there. */
export function useResumePayment() {
  const router = useRouter();
  const { data: account } = useAccount();
  return useMutation({
    mutationFn: (order: Order) => resumePayment(order, Date.now(), account?.timeZone ?? undefined),
    onSuccess: (href) => router.push(href),
  });
}

/** "Cancel": gives the order up and lets its time go, so the credit and the time are free again. */
export function useCancelUnfinished() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (order: Order) => {
      await cancelOrder(order.id);
      const bookingId = bookingIdOf(order);
      // Already let go when the hold ran out: nothing more to do.
      if (bookingId) await releaseHold(bookingId).catch(() => undefined);
    },
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['orders'] }),
        queryClient.invalidateQueries({ queryKey: ['bookings'] }),
      ]),
  });
}
