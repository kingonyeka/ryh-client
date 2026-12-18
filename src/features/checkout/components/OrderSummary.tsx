'use client';

import { useId, useState, type ComponentType } from 'react';

import { CalendarIcon, ChevronDownIcon, type IconProps } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import { formatPrice } from '../products';

export type OrderLine = { label: string; amount: number };

type OrderSummaryProps = {
  /** "Fit Consultation · $149" */
  title: string;
  /** "Mon, Nov 23 · 9:00 AM ET · 30 min" */
  subtitle: string;
  currency: string;
  /** Peach on the payment page; grey after a decline and while processing. */
  tone?: 'peach' | 'grey';
  /** The price lines under "Details" (none: no Details button). */
  details?: { lines: OrderLine[]; credit: number; dueToday: number; footnote?: string };
  /** Beside the title: a calendar for visits and the program (default), a play mark for a course. */
  icon?: ComponentType<IconProps>;
  className?: string;
};

/** 13 / 50 / 13b / S4: what's being paid for; with details, the price lines under "Details". */
export function OrderSummary({
  title,
  subtitle,
  currency,
  tone = 'peach',
  details,
  icon: Icon = CalendarIcon,
  className,
}: OrderSummaryProps) {
  const detailsId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const price = (value: number) => formatPrice(value, currency);

  return (
    <section
      aria-label="Your order"
      className={cn(
        'rounded-md px-4 py-3',
        tone === 'peach' ? 'bg-orange-50' : 'bg-slate-100',
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-background text-primary">
          <Icon className="size-4" />
        </span>
        <div className="min-w-0 flex-1 basis-28">
          <p className="text-body-compact font-bold text-heading">{title}</p>
          <p className="text-caption text-muted">{subtitle}</p>
        </div>
        {details && (
          <button
            type="button"
            aria-expanded={isOpen}
            aria-controls={detailsId}
            onClick={() => setIsOpen((open) => !open)}
            className="ml-auto flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-body-compact font-semibold text-heading focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            Details
            <ChevronDownIcon
              className={cn('size-4 transition-transform', isOpen && 'rotate-180')}
            />
          </button>
        )}
      </div>
      {details && isOpen && (
        <div id={detailsId} className="mt-3 border-t border-border pt-3 text-body-compact">
          <dl>
            {details.lines.map((line) => (
              <div key={line.label} className="flex justify-between gap-4 py-1">
                <dt className="text-foreground">{line.label}</dt>
                <dd className="font-medium text-heading">{price(line.amount)}</dd>
              </div>
            ))}
            {details.credit > 0 && (
              <div className="flex justify-between gap-4 py-1">
                <dt className="text-foreground">Credit</dt>
                <dd className="font-medium text-success-strong">{price(-details.credit)}</dd>
              </div>
            )}
            <div className="flex justify-between gap-4 py-1">
              <dt className="font-bold text-heading">Due today</dt>
              <dd className="font-bold text-heading">{price(details.dueToday)}</dd>
            </div>
          </dl>
          {details.footnote && <p className="pt-1 text-caption text-muted">{details.footnote}</p>}
        </div>
      )}
    </section>
  );
}
