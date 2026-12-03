import { formatMoney } from '@/lib/format-money';
import { cn } from '@/lib/utils';

import type { Receipt } from '../types';

type ReceiptLinesProps = {
  receipt: Receipt;
  currency: string;
  isPaid: boolean;
};

const ROW_CLASSES = 'flex flex-col gap-1 md:flex-row md:items-baseline md:justify-between md:gap-4';

/** PY·02 "What you paid for": items and credits, then subtotal, tax and the total. */
export function ReceiptLines({ receipt, currency, isPaid }: ReceiptLinesProps) {
  const money = (cents: number) => formatMoney(cents, currency);

  return (
    <section aria-label="What you paid for" className="mt-5">
      <h3 className="border-b border-border pb-1 text-eyebrow tracking-wide text-muted uppercase">
        What you paid for
      </h3>
      <ul>
        {receipt.lines.map((line) => {
          const isCredit = line.amountCents < 0;
          return (
            <li
              key={line.title}
              className={cn(ROW_CLASSES, 'border-b border-border', isCredit ? 'py-2' : 'py-3')}
            >
              <div>
                <p
                  className={
                    isCredit ? 'text-body text-foreground' : 'text-label font-semibold text-heading'
                  }
                >
                  {line.title}
                </p>
                {line.description && <p className="text-caption text-muted">{line.description}</p>}
              </div>
              <p
                className={cn(
                  'text-body font-medium',
                  isCredit ? 'text-success-strong' : 'text-heading',
                )}
              >
                {money(line.amountCents)}
              </p>
            </li>
          );
        })}
      </ul>
      <dl className="border-b border-border py-2">
        <div className={cn(ROW_CLASSES, 'py-1.5')}>
          <dt className="text-body text-foreground">Subtotal</dt>
          <dd className="text-body font-medium text-heading">{money(receipt.subtotalCents)}</dd>
        </div>
        <div className={cn(ROW_CLASSES, 'py-1.5')}>
          <dt className="text-body text-foreground">Tax</dt>
          <dd className="text-body font-medium text-heading">{money(receipt.taxCents)}</dd>
        </div>
      </dl>
      <dl className={cn(ROW_CLASSES, 'pt-3 md:items-center')}>
        <dt className="text-label font-bold text-heading">{isPaid ? 'Total paid' : 'Total'}</dt>
        <dd className="text-h3 font-semibold text-heading">{money(receipt.totalCents)}</dd>
      </dl>
    </section>
  );
}
