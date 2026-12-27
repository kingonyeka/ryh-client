import Link from 'next/link';
import type { ComponentType } from 'react';

import {
  CalendarIcon,
  CheckCircleIcon,
  ClockIcon,
  DocumentIcon,
  UserIcon,
  VideoIcon,
  type IconProps,
} from '@/components/ui/icons';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatExactPrice, formatPrice, type Charge } from '@/features/checkout';

import { CREDIT_DAYS } from '../options';
import type { Booking } from '../schemas';

const CHANGE_CLASSES =
  'shrink-0 rounded-sm text-body font-bold text-accent press focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

type RowProps = {
  icon: ComponentType<IconProps>;
  label: string;
  value: string;
  change?: { href: string; label: string };
};

function Row({ icon: Icon, label, value, change }: RowProps) {
  return (
    <li className="flex items-center gap-4 px-6 py-5">
      <span
        aria-hidden="true"
        className="flex size-9 shrink-0 items-center justify-center rounded-md bg-orange-50 text-accent"
      >
        <Icon className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-caption text-muted">{label}</p>
        <p className="mt-1 text-title text-heading">{value}</p>
      </div>
      {change && (
        <Link href={change.href} className={CHANGE_CLASSES}>
          {change.label}
        </Link>
      )}
    </li>
  );
}

type CheckSummaryProps = {
  booking: Booking;
  /** What's charged; undefined while it loads. */
  charge: Charge | undefined;
  /** "Change type" and "Change time"; none for a call the care team booked. */
  changeTypeHref?: string;
  changeTimeHref?: string;
  /** The fee counts toward the Reset (the Fit Consultation). */
  hasCredit: boolean;
};

/** BK·04/05: what's booked, what it costs, and what the fee counts toward. */
export function CheckSummary({
  booking,
  charge,
  changeTypeHref,
  changeTimeHref,
  hasCredit,
}: CheckSummaryProps) {
  const { visitType, local } = booking;
  const price = charge && formatExactPrice(charge.dueToday, charge.currency);

  return (
    <>
      <section
        aria-label="Your booking"
        className="overflow-hidden rounded-lg border border-border bg-background"
      >
        <ul className="divide-y divide-border">
          <Row
            icon={visitType.key === 'strategy' ? DocumentIcon : VideoIcon}
            label="Consultation"
            value={visitType.shortName}
            change={changeTypeHref ? { href: changeTypeHref, label: 'Change type' } : undefined}
          />
          <Row icon={ClockIcon} label="Length" value={`${visitType.minutes} min · video call`} />
          <Row
            icon={CalendarIcon}
            label="Date and time"
            value={`${local.date} · ${local.time} ${local.zone}`}
            change={changeTimeHref ? { href: changeTimeHref, label: 'Change time' } : undefined}
          />
          <Row icon={UserIcon} label="With" value="Dr. Dieter, Lead Physician" />
        </ul>
        <div className="flex flex-wrap items-center justify-between gap-4 bg-surface px-6 py-6">
          <span className="text-title text-heading">Price for {visitType.shortName}</span>
          {charge && price ? (
            <span className="text-h2 text-heading">
              {price} {charge.currency}
            </span>
          ) : (
            <Skeleton className="h-8 w-36 bg-background" />
          )}
        </div>
      </section>
      {hasCredit && charge && (
        <p className="mt-5 flex items-start gap-3 rounded-md bg-success-50 px-4 py-3 text-body text-success-800">
          <CheckCircleIcon className="mt-0.5 size-5 shrink-0" />
          Your {formatPrice(charge.dueToday, charge.currency)} counts toward the 12-week Reset if
          you join within {CREDIT_DAYS} days.
        </p>
      )}
      <p className="mt-6 flex items-center gap-2 text-caption text-muted">
        <CalendarIcon className="size-4 shrink-0" />
        Free to change or cancel up to 24 hours before the call.
      </p>
    </>
  );
}
