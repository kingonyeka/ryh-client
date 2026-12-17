'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ArrowLeftIcon } from '@/components/ui/icons';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { orderHref, pageAfterPayment } from '@/features/booking';
import { BOOK_HREF, DeclinedNotice, getOrder, type Order } from '@/features/checkout';
import { ReceiptDialog, type BillingRecord } from '@/features/profile';
import { useRequireAccount } from '@/hooks/useRequireAccount';
import { getErrorCode } from '@/lib/api-client';
import { retryTemporary } from '@/lib/retry';

import { orderStatus, type PaymentRow } from '../order-view';
import { OrderPayments } from './OrderPayments';
import { PayNow } from './PayNow';

const PAYMENTS_HREF = '/profile/payments';
const DECLINED_PARAM = 'declined';
const NOT_FOUND = 'order_not_found';

function receiptFor(order: Order, row: PaymentRow, title: string): BillingRecord | null {
  if (!row.paymentId || !row.date) return null;
  return {
    id: row.paymentId,
    orderId: order.id,
    paidAt: row.date,
    title,
    description: `Order ${order.reference}`,
    amount: row.amount,
    currency: order.currency,
    status: order.status === 'refunded' ? 'refunded' : 'paid',
    hasReceipt: true,
  };
}

function Frame({ children }: { children: ReactNode }) {
  return (
    <main className="flex-1 px-6 pt-8 pb-10 md:px-8">
      <div className="mx-auto w-full max-w-160">
        <Link
          href={PAYMENTS_HREF}
          className="inline-flex items-center gap-2 rounded-md text-body-sm font-bold text-heading hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <ArrowLeftIcon className="size-5" />
          Payments &amp; receipts
        </Link>
        <div className="mt-6 flex flex-col gap-6 rounded-lg border border-border bg-background p-6 md:p-8">
          {children}
        </div>
      </div>
    </main>
  );
}

/**
 * Not designed: `/orders/:id`, where the API's payment emails lead ("Pay now", "Try again", "View
 * receipt"). Shows each payment of the order and takes the next one.
 */
export function OrderScreen({ orderId }: { orderId: string }) {
  const router = useRouter();
  const isDeclined = useSearchParams().get(DECLINED_PARAM) === '1';
  const account = useRequireAccount(orderHref(orderId));
  const [receipt, setReceipt] = useState<BillingRecord | null>(null);
  const query = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => getOrder(orderId),
    enabled: Boolean(account.data),
    retry: retryTemporary,
  });
  const order = query.data;
  // A first payment that never went through: its own payment page has the held time or place.
  const checkoutHref =
    order?.status === 'pending_payment' ? pageAfterPayment(order, 'declined') : null;

  useEffect(() => {
    if (checkoutHref) router.replace(checkoutHref);
  }, [checkoutHref, router]);

  if (account.isLoadingError || query.isLoadingError) {
    const isMissing = getErrorCode(query.error) === NOT_FOUND;
    return (
      <Frame>
        <h1 className="text-h2 text-heading">Your order</h1>
        {isMissing ? (
          <Alert tone="warning" title="We couldn't find this order">
            It may belong to another account. Your own payments are under Payments &amp; receipts.
          </Alert>
        ) : (
          <Alert tone="error" title="We couldn't load your order">
            Please check your connection and try again.
            <Button
              variant="secondary"
              size="sm"
              className="mt-3 flex"
              onClick={() => void (account.isLoadingError ? account.refetch() : query.refetch())}
            >
              Try again
            </Button>
          </Alert>
        )}
      </Frame>
    );
  }
  if (!order || !account.data || checkoutHref) {
    return (
      <Frame>
        <h1 className="sr-only">Your order</h1>
        <SkeletonGroup label="Loading your order" className="flex flex-col gap-6">
          <div>
            <Skeleton className="h-8 w-64 max-w-full" />
            <Skeleton className="mt-3 h-4 w-40 rounded-sm" />
          </div>
          <Skeleton className="h-52 rounded-lg" />
          <Skeleton className="h-12" />
        </SkeletonGroup>
      </Frame>
    );
  }

  const title = order.lines.map((line) => line.name).join(', ');
  const status = orderStatus(order);
  const next = order.nextInstallment;

  return (
    <Frame>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-h2 text-heading">{title}</h1>
          <p className="mt-1 text-body-sm text-muted">Order {order.reference}</p>
        </div>
        {status && <Badge tone={status.tone}>{status.label}</Badge>}
      </div>

      {isDeclined && next && <DeclinedNotice />}
      {order.status === 'overdue' && !isDeclined && (
        <Alert tone="warning" title="A payment is overdue">
          Pay it now to keep your access. Nothing you have done so far is lost.
        </Alert>
      )}
      {order.status === 'cancelled' && (
        <Alert tone="info" title="This order was cancelled">
          Nothing more will be charged.{' '}
          <Link href={BOOK_HREF} className="font-bold underline">
            See what you can book
          </Link>
        </Alert>
      )}
      {order.status === 'refunded' && (
        <Alert tone="info" title="This order was refunded">
          The money goes back to the card you paid with, usually within 5 to 10 days.
        </Alert>
      )}

      <OrderPayments
        order={order}
        timeZone={account.data.timeZone}
        onOpenReceipt={(row) => setReceipt(receiptFor(order, row, title))}
      />
      {next && <PayNow orderId={order.id} installment={next} currency={order.currency} />}

      <ReceiptDialog
        record={receipt}
        billedToName={account.data.fullName}
        timeZone={account.data.timeZone}
        onClose={() => setReceipt(null)}
      />
    </Frame>
  );
}
