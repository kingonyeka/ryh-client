'use client';

import { useId, useState } from 'react';

import { CalendarIcon, ChevronDownIcon } from '@/components/ui/icons';
import { formatPrice, type Quote } from '@/features/checkout';
import { cn } from '@/lib/utils';

import type { Booking } from '../schemas';

type PaymentSummaryProps = {
  booking: Booking;
  /** What's paid now, in the smallest unit of `currency`. */
  amount: number;
  currency: string;
  /** 13 and 50: the price lines under "Details". */
  quote?: Quote;
  /** Peach on 13; grey after a decline (50) and while processing (13b). */
  tone?: 'peach' | 'grey';
  className?: string;
};

/** 13 / 50 / 13b: what's being paid for; with a quote, the price lines under "Details". */
export function PaymentSummary({
  booking,
  amount,
  currency,
  quote,
  tone = 'peach',
  className,
}: PaymentSummaryProps) {
  const detailsId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const price = (value: number) => formatPrice(value, currency);
  const { date, time, zone } = booking.local;
  const credit = quote?.credit?.applied ?? 0;

  return (
    <section
      aria-label="Your order"
      className={cn(
        'rounded-md px-4 py-3',
        tone === 'peach' ? 'bg-orange-50' : 'bg-slate-100',
        className,
      )}
    >
      <div className="flex items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-background text-primary">
          <CalendarIcon className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-body-compact font-bold text-heading">
            {booking.visitType.shortName} · {price(amount)}
          </p>
          <p className="text-caption text-muted">
            {date} · {time} {zone} · {booking.visitType.minutes} min
            {!quote && ' · Dr. Dieter'}
          </p>
        </div>
        {quote && (
          <button
            type="button"
            aria-expanded={isOpen}
            aria-controls={detailsId}
            onClick={() => setIsOpen((open) => !open)}
            className="flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-body-compact font-semibold text-heading focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            Details
            <ChevronDownIcon
              className={cn('size-4 transition-transform', isOpen && 'rotate-180')}
            />
          </button>
        )}
      </div>
      {quote && isOpen && (
        <div id={detailsId} className="mt-3 border-t border-border pt-3 text-body-compact">
          <dl>
            {quote.items.map((item) => (
              <div key={item.productId} className="flex justify-between gap-4 py-1">
                <dt className="text-foreground">{item.name}</dt>
                <dd className="font-medium text-heading">{price(item.unitAmount)}</dd>
              </div>
            ))}
            {credit > 0 && (
              <div className="flex justify-between gap-4 py-1">
                <dt className="text-foreground">Credit</dt>
                <dd className="font-medium text-success-strong">{price(-credit)}</dd>
              </div>
            )}
            <div className="flex justify-between gap-4 py-1">
              <dt className="font-bold text-heading">Due today</dt>
              <dd className="font-bold text-heading">{price(amount)}</dd>
            </div>
          </dl>
          <p className="pt-1 text-caption text-muted">
            Video call with Dr. Dieter · {booking.visitType.minutes} min · {booking.local.zone}
          </p>
        </div>
      )}
    </section>
  );
}
