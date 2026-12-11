import { ClockIcon, CloseIcon, InfoIcon } from '@/components/ui/icons';
import { formatShortCountdown } from '@/hooks/useCountdown';
import { cn } from '@/lib/utils';

import type { Booking } from '../schemas';

type HoldBannerProps = {
  booking: Booking;
  secondsLeft: number;
  /** After a clash: "Next available — we're holding it for you…" (49). */
  isNextAvailable: boolean;
};

/** 11 / 49: the held time and how long it's held. */
export function HoldBanner({ booking, secondsLeft, isNextAvailable }: HoldBannerProps) {
  const { date, time, zone } = booking.local;

  return (
    <div
      role="status"
      className="flex flex-col items-start gap-4 rounded-md bg-success-25 px-5 py-4 md:flex-row md:items-center"
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-background text-success-500">
        <ClockIcon className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-body-lg font-bold text-heading">
          {date} · {time} {zone}
        </p>
        <p className="text-body-md text-muted">
          {isNextAvailable
            ? "Next available — we're holding it for you for 10 minutes."
            : "We're holding this time for you for 10 minutes."}
        </p>
      </div>
      <p className="inline-flex h-8 shrink-0 items-center gap-2 rounded-md bg-background px-3 text-body-md font-bold text-heading">
        <ClockIcon className="size-4" />
        {formatShortCountdown(secondsLeft)} left
      </p>
    </div>
  );
}

/** 49: someone else took the time just as it was picked. */
export function SlotTakenBanner({ onDismiss }: { onDismiss: () => void }) {
  return (
    <div role="alert" className="flex items-start gap-4 rounded-md bg-navy-900 p-4">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-primary text-on-primary">
        <InfoIcon className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-body-md font-bold text-on-brand">That time was just booked</p>
        <p className="text-body-compact text-on-brand-muted">
          Sorry about that — here are the next available times.
        </p>
      </div>
      <button
        type="button"
        aria-label="Dismiss"
        onClick={onDismiss}
        className="flex size-9 shrink-0 items-center justify-center rounded-md bg-background text-heading focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        <CloseIcon className="size-4" />
      </button>
    </div>
  );
}

/** Not designed: the hold ran out before Continue. */
export function HoldExpiredBanner({ className }: { className?: string }) {
  return (
    <div role="alert" className={cn('rounded-md bg-warning-50 px-5 py-4', className)}>
      <p className="text-body-md font-bold text-warning-800">Your hold ended</p>
      <p className="text-body-compact text-warning-800">
        We held that time for 10 minutes. Pick a time again to carry on.
      </p>
    </div>
  );
}
