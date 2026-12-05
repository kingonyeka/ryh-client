import { cn } from '@/lib/utils';

import { formatPlacesTaken } from '../../cohort-format';
import type { Cohort } from '../../types';

/** One dot per place in the cohort, taken ones in orange. Read out as "8 of 12 places taken". */
export function CohortDots({ cohort, className }: { cohort: Cohort; className?: string }) {
  return (
    <span
      role="img"
      aria-label={formatPlacesTaken(cohort)}
      className={cn('flex justify-between', className)}
    >
      {Array.from({ length: cohort.capacity }, (_, index) => (
        <span
          key={index}
          className={cn(
            'size-4 rounded-full',
            index < cohort.placesTaken ? 'bg-primary' : 'bg-navy-100',
          )}
        />
      ))}
    </span>
  );
}
