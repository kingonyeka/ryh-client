import { formatMoney } from '@/lib/format-money';
import { cn } from '@/lib/utils';

import type { Receipt } from '../schemas';

const ROW_CLASSES = 'flex flex-col gap-1 md:flex-row md:items-baseline md:justify-between md:gap-4';

/** PY·02 "What you paid for": the order's items, any refund, then what this payment paid. */
export function ReceiptLines({ receipt }: { receipt: Receipt }) {
  const money = (amount: number) => formatMoney(amount, receipt.currency);

  return (
    <section aria-label="What you paid for" className="mt-5">
      <h3 className="border-b border-border pb-1 text-eyebrow tracking-wide text-muted uppercase">
        What you paid for
      </h3>
      <ul>
        {receipt.lines.map((line, index) => (
          <li
            key={`${line.name}-${index}`}
            className={cn(ROW_CLASSES, 'border-b border-border py-3')}
          >
            <p className="text-label font-semibold text-heading">{line.name}</p>
            <p className="text-body font-medium text-heading">{money(line.amount)}</p>
          </li>
        ))}
      </ul>
      {receipt.refunded > 0 && (
        <dl className={cn(ROW_CLASSES, 'border-b border-border py-3')}>
          <dt className="text-body text-foreground">Refunded</dt>
          <dd className="text-body font-medium text-success-strong">{money(-receipt.refunded)}</dd>
        </dl>
      )}
      <dl className={cn(ROW_CLASSES, 'pt-3 md:items-center')}>
        <dt className="text-label font-bold text-heading">
          Total paid
          {receipt.installment && (
            <span className="block text-caption font-normal text-muted">
              Payment {receipt.installment.number} of {receipt.installment.count}
            </span>
          )}
        </dt>
        <dd className="text-h3 font-semibold text-heading">{money(receipt.amount)}</dd>
      </dl>
    </section>
  );
}
