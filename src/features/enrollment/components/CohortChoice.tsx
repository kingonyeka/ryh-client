import { RADIO_DOT_CLASSES, RADIO_INPUT_CLASSES } from '@/components/ui/Radio';
import { CalendarIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import { FEW_PLACES } from '../content';
import { formatShortStartDate, formatStartDate } from '../format';
import type { Cohort } from '../schemas';

/** A start date can be picked when it takes sign-ups and still has a place. */
export function isPickable(cohort: Cohort) {
  return cohort.signupsOpen && cohort.placesLeft > 0;
}

function placesLabel(cohort: Cohort) {
  if (!cohort.signupsOpen) {
    return cohort.signupsOpenAt
      ? `Opens ${formatShortStartDate(cohort.signupsOpenAt.slice(0, 10))}`
      : 'Not open yet';
  }
  if (cohort.placesLeft === 0) return 'Full';
  return `${cohort.placesLeft} of ${cohort.capacity} places left`;
}

type CohortChoiceProps = {
  cohorts: readonly Cohort[];
  selectedId: string | undefined;
  onSelect: (id: string) => void;
};

/** S3 "Pick your start date": one radio card per cohort, with its places. */
export function CohortChoice({ cohorts, selectedId, onSelect }: CohortChoiceProps) {
  return (
    <fieldset>
      <legend className="text-overline text-muted uppercase">Pick your start date</legend>
      <div className="mt-3 flex flex-col gap-3">
        {cohorts.map((cohort) => {
          const isOpen = isPickable(cohort);
          const isFew = isOpen && cohort.placesLeft <= FEW_PLACES;
          return (
            <label
              key={cohort.id}
              className={cn(
                'flex items-center gap-4 rounded-lg border border-border bg-background p-4 md:px-6 md:py-5',
                'has-checked:border-primary has-checked:ring-1 has-checked:ring-primary',
                'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus',
                !isOpen && 'cursor-not-allowed opacity-60',
              )}
            >
              <span className="relative flex size-6 shrink-0">
                <input
                  type="radio"
                  name="cohort"
                  value={cohort.id}
                  checked={selectedId === cohort.id}
                  disabled={!isOpen}
                  onChange={() => onSelect(cohort.id)}
                  className={cn(
                    RADIO_INPUT_CLASSES,
                    'checked:border-primary checked:bg-primary focus-visible:outline-none',
                  )}
                />
                <span aria-hidden="true" className={cn(RADIO_DOT_CLASSES, 'top-2 left-2')} />
              </span>
              <span className="hidden size-11 shrink-0 items-center justify-center rounded-md bg-info-50 text-info-700 sm:flex">
                <CalendarIcon className="size-5" />
              </span>
              {/* Phones: the places go under the date, which needs the whole line. */}
              <span className="flex min-w-0 flex-1 flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-4">
                <span className="min-w-0 flex-1">
                  <span className="block text-body-md font-bold text-heading">
                    {formatStartDate(cohort.startsOn)}
                  </span>
                  <span className="block text-body-compact text-muted">
                    {[cohort.schedule, `${cohort.classCount} live sessions`]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </span>
                <span
                  className={cn(
                    'shrink-0 rounded-full px-2 py-1 text-caption font-semibold',
                    isFew ? 'bg-orange-50 text-orange-700' : 'bg-slate-100 text-heading',
                  )}
                >
                  {placesLabel(cohort)}
                </span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
