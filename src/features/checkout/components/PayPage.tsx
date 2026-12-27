import Link from 'next/link';
import type { ReactNode } from 'react';

import { ArrowLeftIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

const VARIANTS = {
  // BC·05/06: the card form on the left, the order summary on the right, across the page.
  course: {
    frame: '',
    grid: 'lg:grid-cols-[minmax(0,1fr)_25rem] lg:gap-8',
    pay: 'lg:order-1',
    summary: 'lg:order-2',
  },
  // BK·04/05: what's booked on the left, the card form on the right, in the booking column.
  booking: {
    frame: 'mx-auto max-w-280',
    grid: 'lg:grid-cols-[minmax(0,1fr)_27.5rem] lg:gap-10',
    pay: 'lg:order-2',
    summary: 'lg:order-1',
  },
} as const;

type PayPageProps = {
  variant: keyof typeof VARIANTS;
  /** "Back to course", "Back to your details"; none when there's no earlier step. */
  back?: { href: string; label: string };
  title: string;
  lead?: ReactNode;
  /** Beside the title: the held time's countdown. */
  titleAside?: ReactNode;
  /** Across both columns, under the title: a declined card, an ended hold. */
  notices?: ReactNode;
  /** What's paid for. Phones show it before the card form. */
  summary: ReactNode;
  /** The card form (StripePanel). */
  pay: ReactNode;
};

const BACK_CLASSES =
  'inline-flex items-center gap-2 self-start rounded-sm text-body font-bold text-heading press focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

/** BC·05/06 and BK·04/05: the two-column payment page, Stripe's form on the page itself. */
export function PayPage({
  variant,
  back,
  title,
  lead,
  titleAside,
  notices,
  summary,
  pay,
}: PayPageProps) {
  const styles = VARIANTS[variant];
  return (
    <div className="px-6 pt-8 pb-16 md:px-8 lg:px-page lg:pt-10">
      <div className={styles.frame}>
        {back && (
          <Link href={back.href} className={BACK_CLASSES}>
            <ArrowLeftIcon className="size-5" />
            {back.label}
          </Link>
        )}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-h1-mobile text-heading md:text-h1">{title}</h1>
          {titleAside}
        </div>
        {lead && <p className="mt-4 text-body-lg text-muted">{lead}</p>}
        {notices && <div className="mt-6 flex flex-col gap-4">{notices}</div>}
        <div className={cn('mt-6 grid items-start gap-6', styles.grid)}>
          <div className={cn('min-w-0', styles.summary)}>{summary}</div>
          <div className={cn('min-w-0', styles.pay)}>{pay}</div>
        </div>
      </div>
    </div>
  );
}
