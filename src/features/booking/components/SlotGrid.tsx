import { CheckCircleIcon, SpinnerIcon, StarIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import type { AvailabilityDay } from '../schemas';
import { groupByPeriod } from '../time';

type SlotGridProps = {
  day: AvailabilityDay;
  /** The held time (startsAt); when rescheduling, the new time picked so far. */
  heldAt?: string;
  /** Rescheduling: the time they have now, which the API sends as taken. */
  bookedAt?: string;
  /** The time being held right now. */
  pendingAt?: string;
  /** The time someone else just took (49). */
  lostAt?: string;
  /** Next free times offered after a clash; the first is held for them ("NEXT"). */
  suggested: readonly string[];
  onPick: (startsAt: string) => void;
};

/** 11 / 49: a day's times by morning, afternoon and evening. */
export function SlotGrid({
  day,
  heldAt,
  bookedAt,
  pendingAt,
  lostAt,
  suggested,
  onPick,
}: SlotGridProps) {
  const pickedLabel = bookedAt ? '(selected)' : '(held for you)';
  const groups = groupByPeriod(day);

  return (
    <div className="flex flex-col gap-6">
      {groups.map((group) => (
        <section key={group.title} aria-label={group.title}>
          <h3 className="text-body-md font-semibold text-heading">{group.title}</h3>
          <ul className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
            {group.slots.map((slot) => {
              const isHeld = slot.startsAt === heldAt;
              const isLost = slot.startsAt === lostAt;
              const isNext = suggested[0] === slot.startsAt;
              const isSuggested = suggested.includes(slot.startsAt) && !isNext;
              const isTaken = !slot.available || isLost;
              return (
                <li key={slot.startsAt} className="relative">
                  <button
                    type="button"
                    disabled={isTaken || Boolean(pendingAt)}
                    aria-pressed={isHeld}
                    onClick={() => onPick(slot.startsAt)}
                    className={cn(
                      // Narrow slots put the Taken / Just booked tag under the time.
                      'flex h-12 w-full flex-wrap content-center items-center justify-center gap-x-2 rounded-md border text-body-md font-semibold',
                      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
                      isHeld && 'border-primary bg-orange-50 text-heading',
                      isLost && 'border-dashed border-error-600 bg-error-50 text-error-800',
                      isTaken && !isLost && 'border-dashed border-slate-300 font-normal text-muted',
                      !isHeld &&
                        !isTaken &&
                        'border-navy-500 bg-background text-heading hover:bg-action-hover',
                    )}
                  >
                    {slot.startsAt === pendingAt ? (
                      <SpinnerIcon className="size-4" />
                    ) : isHeld ? (
                      <CheckCircleIcon className="size-4" />
                    ) : isSuggested ? (
                      <StarIcon className="size-4" />
                    ) : null}
                    <span className="whitespace-nowrap">{slot.label}</span>
                    {isLost ? (
                      <span className="text-caption whitespace-nowrap">Just booked</span>
                    ) : isTaken ? (
                      <span className="text-caption whitespace-nowrap">
                        {slot.startsAt === bookedAt ? 'Booked' : 'Taken'}
                      </span>
                    ) : null}
                    {isHeld && <span className="sr-only">{pickedLabel}</span>}
                  </button>
                  {isNext && (
                    <span className="pointer-events-none absolute -top-2 -right-2 flex h-5 items-center rounded-md bg-primary px-2 text-caption font-bold text-on-primary">
                      NEXT
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
