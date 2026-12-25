import { CalendarIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import { FEW_PLACES } from '../content';
import { formatStartDate } from '../format';
import type { Cohort } from '../schemas';

const TITLE_ID = 'start-date-title';

/** S3: the cohort they're joining. Its date is set, so it's shown, not picked (user, 2026-12-24). */
export function StartDateCard({ cohort }: { cohort: Cohort }) {
  const isFew = cohort.placesLeft <= FEW_PLACES;

  return (
    <section aria-labelledby={TITLE_ID}>
      <h2 id={TITLE_ID} className="text-overline text-muted uppercase">
        Your start date
      </h2>
      <div className="mt-3 flex items-center gap-4 rounded-lg border border-primary bg-background p-4 ring-1 ring-primary md:px-6 md:py-5">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-info-50 text-info-700">
          <CalendarIcon className="size-5" />
        </span>
        {/* Phones: the places go under the date, which needs the whole line. */}
        <div className="flex min-w-0 flex-1 flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-body-md font-bold text-heading">
              {formatStartDate(cohort.startsOn)}
            </p>
            <p className="text-body-compact text-muted">
              {[cohort.schedule, `${cohort.classCount} live sessions`].filter(Boolean).join(' · ')}
            </p>
          </div>
          <p
            className={cn(
              'shrink-0 rounded-full px-2 py-1 text-caption font-semibold',
              isFew ? 'bg-orange-50 text-orange-700' : 'bg-slate-100 text-heading',
            )}
          >
            {cohort.placesLeft} of {cohort.capacity} places left
          </p>
        </div>
      </div>
    </section>
  );
}
