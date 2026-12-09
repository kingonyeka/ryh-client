import Link from 'next/link';

import { CalendarIcon, ClockIcon } from '@/components/ui/icons';
import { formatShortCountdown } from '@/hooks/useCountdown';
import { cn } from '@/lib/utils';

import type { Booking } from '../schemas';

type BookingSummaryBarProps = {
  booking: Booking;
  /** Seconds left on the hold; null once it has ended. */
  secondsLeft: number | null;
  changeHref: string;
};

/** 12 (and later 13): the held consultation, its hold timer and a way back to change the time. */
export function BookingSummaryBar({ booking, secondsLeft, changeHref }: BookingSummaryBarProps) {
  const { date, time, zone } = booking.local;
  const isHeld = secondsLeft !== null;

  return (
    <section
      aria-label="Your consultation"
      className="flex flex-col gap-3 rounded-lg border border-border bg-background px-4 py-3 md:h-14 md:flex-row md:items-center md:gap-4 md:py-0"
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-orange-50 text-primary">
          <CalendarIcon className="size-4" />
        </span>
        <p className="min-w-0 text-body-compact font-bold text-heading">
          {booking.visitType.shortName} · {date} · {time} {zone}
        </p>
      </div>
      <div className="flex items-center justify-between gap-4 pl-12 md:pl-0">
        <p
          className={cn(
            'inline-flex h-7 items-center gap-2 rounded-md px-2 text-caption font-semibold whitespace-nowrap',
            isHeld ? 'bg-slate-200 text-heading' : 'bg-warning-50 text-warning-800',
          )}
        >
          <ClockIcon className="size-4" />
          {isHeld ? `Held · ${formatShortCountdown(secondsLeft)}` : 'Hold ended'}
        </p>
        <Link
          href={changeHref}
          className="rounded-md px-2 py-1 text-body font-bold text-heading hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          Change
        </Link>
      </div>
    </section>
  );
}
