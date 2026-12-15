import type { ReactNode } from 'react';

import { CalendarIcon, ShieldIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import { formatWhen } from '../change-visit';

type CurrentBookingProps = { startsAt: string; timeZone?: string; children?: ReactNode };

/** RS·01, RS·04, RS·06: "Currently booked", with a chip on the right. */
export function CurrentBooking({ startsAt, timeZone, children }: CurrentBookingProps) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-md border border-border px-4 py-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-slate-100 text-heading">
        <CalendarIcon className="size-5" />
      </span>
      <div className="min-w-0 flex-1 basis-44">
        <p className="text-caption text-muted">Currently booked</p>
        <p className="text-body-lg font-bold text-heading">{formatWhen(startsAt, timeZone)}</p>
      </div>
      {children}
    </div>
  );
}

/** The grey chip in it: "Video · 30 min". */
export function QuietChip({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <span
      className={cn(
        'rounded-md bg-slate-100 px-2 py-1 text-caption font-semibold whitespace-nowrap text-muted',
        className,
      )}
    >
      {children}
    </span>
  );
}

/** The rule, under every step. */
export function FreeChangeNote({ className }: { className?: string }) {
  return (
    <p className={cn('flex items-center gap-2 text-caption text-muted', className)}>
      <ShieldIcon className="size-4 shrink-0 text-success-500" />
      Reschedule or cancel for free up to 24 hours before your visit.
    </p>
  );
}
