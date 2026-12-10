import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { formatMoney } from '@/lib/format-money';
import { cn } from '@/lib/utils';

import { formatBillingDate } from '../billing-format';
import type { BillingRecord, BillingStatus } from '../types';

export const BILLING_STATUS: Record<BillingStatus, { label: string; tone: BadgeTone }> = {
  paid: { label: 'Paid', tone: 'success' },
  refunded: { label: 'Refunded', tone: 'subtle' },
};

// Column widths from PY·01 (the first includes the card's 24px inset). The table shows once the
// card is 768px wide (`@3xl`, BillingHistory is the container); narrower cards stack each row.
export const BILLING_COLUMNS = {
  date: '@3xl:w-36.5 @3xl:pl-6',
  item: '@3xl:w-55.5 @3xl:pr-4',
  method: '@3xl:w-35.5',
  amount: '@3xl:w-30.5',
  status: '',
  action: '@3xl:pr-6 @3xl:text-right',
} as const;

const CELL_CLASSES = 'block @3xl:table-cell @3xl:py-4 @3xl:align-middle';

type BillingRowProps = {
  record: BillingRecord;
  timeZone: string | null;
  onOpenReceipt: (record: BillingRecord) => void;
};

/** One PY·01 row: a table row from 768px, a stacked card below. */
export function BillingRow({ record, timeZone, onOpenReceipt }: BillingRowProps) {
  const status = BILLING_STATUS[record.status];

  return (
    <tr className="flex flex-col items-start gap-3 border-t border-border px-4 py-5 @3xl:table-row @3xl:p-0">
      <td className={cn(CELL_CLASSES, BILLING_COLUMNS.date, 'text-body text-muted')}>
        {formatBillingDate(record.paidAt, timeZone)}
      </td>
      <td className={cn(CELL_CLASSES, BILLING_COLUMNS.item)}>
        <p className="text-label font-semibold text-heading">{record.title}</p>
        <p className="text-caption text-muted">{record.description}</p>
      </td>
      <td className={cn(CELL_CLASSES, BILLING_COLUMNS.method, 'text-body text-foreground')}>
        {/* The orders API doesn't give the card (user, 2026-12-10: keep the column). */}
        <span aria-hidden="true">—</span>
        <span className="sr-only">Not shown</span>
      </td>
      <td className={cn(CELL_CLASSES, BILLING_COLUMNS.amount, 'text-body font-bold text-heading')}>
        {formatMoney(record.amount, record.currency)}
      </td>
      <td className={cn(CELL_CLASSES, BILLING_COLUMNS.status)}>
        <Badge tone={status.tone}>{status.label}</Badge>
      </td>
      <td className={cn(CELL_CLASSES, BILLING_COLUMNS.action)}>
        {record.hasReceipt && (
          <button
            type="button"
            onClick={() => onOpenReceipt(record)}
            className="rounded-sm text-body font-bold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            Receipt
            <span className="sr-only">
              {' '}
              for {record.title}, {formatBillingDate(record.paidAt, timeZone)}
            </span>
          </button>
        )}
      </td>
    </tr>
  );
}
