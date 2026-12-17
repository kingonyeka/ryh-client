'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';

import { Alert } from '@/components/ui/Alert';
import { getOrder, type Order } from '@/features/checkout';
import { retryTemporary } from '@/lib/retry';

import { BOOKING_ROUTES, ORDER_PARAM } from '../links';
import { pageAfterPayment } from '../payment-routes';

const CANCELLED = 'cancelled';

/** A declined card leaves the order with no open payment; backing out leaves it open. */
function outcomeOf(order: Order) {
  return order.pendingPayment || order.status === CANCELLED ? 'back' : 'declined';
}

/**
 * `/checkout/cancelled?order=`: back from the provider without paying. A declined card goes to 50
 * (the payment page with Retry); backing out goes to the payment page as it was. Bookings and
 * the program each have their own payment page.
 */
export function PaymentCancelledScreen() {
  const router = useRouter();
  const orderId = useSearchParams().get(ORDER_PARAM) ?? undefined;
  const order = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => getOrder(orderId ?? ''),
    enabled: Boolean(orderId),
    retry: retryTemporary,
  });
  const next = order.data ? pageAfterPayment(order.data, outcomeOf(order.data)) : null;

  useEffect(() => {
    if (next) router.replace(next);
  }, [next, router]);

  const isLost = !orderId || order.isError || (order.data && !next);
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
