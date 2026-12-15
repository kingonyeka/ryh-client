import { Badge, type BadgeTone } from '@/components/ui/Badge';
import type { Order } from '@/features/checkout';
import { formatBillingDate } from '@/features/profile';
import { formatMoney } from '@/lib/format-money';

import { paymentRows, type PaymentRow } from '../order-view';

const ROW_STATUS: Record<PaymentRow['status'], { label: string; tone: BadgeTone; when: string }> = {
  paid: { label: 'Paid', tone: 'success', when: 'Paid' },
  overdue: { label: 'Overdue', tone: 'error', when: 'Was due' },
  due: { label: 'To pay', tone: 'neutral', when: 'Due' },
  cancelled: { label: 'Cancelled', tone: 'subtle', when: '' },
};

type OrderPaymentsProps = {
  order: Order;
  timeZone: string | null;
  onOpenReceipt: (row: PaymentRow) => void;
};

/** Each payment of the order: what it is, when, how much, and its receipt. */
export function OrderPayments({ order, timeZone, onOpenReceipt }: OrderPaymentsProps) {
  const rows = paymentRows(order);

  return (
    <ul className="rounded-lg border border-border">
      {rows.map((row) => {
        const status = ROW_STATUS[row.status];
        return (
          <li
            key={row.number}
            className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border px-4 py-4 first:border-t-0 md:px-5"
          >
            <div className="min-w-40 flex-1">
              <p className="text-label font-semibold text-heading">
                {rows.length > 1 ? `Payment ${row.number} of ${rows.length}` : 'Paid in full'}
              </p>
              {row.date && status.when && (
                <p className="text-caption text-muted">
                  {status.when} {formatBillingDate(row.date, timeZone)}
                </p>
              )}
            </div>
            <Badge tone={status.tone} className="py-1">
              {status.label}
            </Badge>
            <p className="text-body font-bold text-heading">
              {formatMoney(row.amount, order.currency)}
            </p>
            {row.paymentId && (
              <button
                type="button"
                onClick={() => onOpenReceipt(row)}
                className="rounded-sm text-body font-bold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
              >
                Receipt
                <span className="sr-only"> for payment {row.number}</span>
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
