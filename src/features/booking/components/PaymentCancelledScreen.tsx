'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';

import { Alert } from '@/components/ui/Alert';
import { getOrder } from '@/features/checkout';

import { bookingIdOf, orderOutcome } from '../hooks/usePaymentProgress';
import { BOOKING_PARAM, BOOKING_ROUTES, DECLINED_PARAM, ORDER_PARAM } from '../links';

/**
 * `/checkout/cancelled?order=`: back from the provider without paying. A declined card goes to 50
 * (the payment page with Retry); backing out goes to the payment page as it was.
 */
export function PaymentCancelledScreen() {
  const router = useRouter();
  const orderId = useSearchParams().get(ORDER_PARAM) ?? undefined;
  const order = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => getOrder(orderId ?? ''),
    enabled: Boolean(orderId),
    retry: false,
  });
  const bookingId = order.data ? bookingIdOf(order.data) : undefined;

  useEffect(() => {
    if (!order.data || !bookingId || !orderId) return;
    const params = new URLSearchParams({ [BOOKING_PARAM]: bookingId });
    if (orderOutcome(order.data) === 'declined') {
      params.set(ORDER_PARAM, orderId);
      params.set(DECLINED_PARAM, '1');
    }
    router.replace(`${BOOKING_ROUTES.payment}?${params.toString()}`);
  }, [order.data, bookingId, orderId, router]);

  const isLost = !orderId || order.isError || (order.data && !bookingId);
  return (
    <div className="px-6 pt-6 pb-16 md:px-8 md:pt-16">
      <div className="mx-auto max-w-160">
        {isLost ? (
          <Alert tone="warning" title="Your payment was cancelled">
            Nothing was charged.{' '}
            <Link href={BOOKING_ROUTES.time} className="font-bold underline">
              Pick a time
            </Link>{' '}
            to book again.
          </Alert>
        ) : (
          <p role="status" className="text-center text-body-md text-muted">
            Taking you back to your payment…
          </p>
        )}
      </div>
    </div>
  );
}
