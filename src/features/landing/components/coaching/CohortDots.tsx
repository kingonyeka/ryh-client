import { cn } from '@/lib/utils';

import { formatCapacity } from '../../cohort-format';
import type { Cohort } from '../../types';

/**
 * One dot per place in the cohort. Read out as "12 places per cohort". Smaller dots on phones, so
 * a full cohort fits the card at 320px.
 */
export function CohortDots({ cohort, className }: { cohort: Cohort; className?: string }) {
  return (
    <span
      role="img"
      aria-label={formatCapacity(cohort)}
      className={cn('flex justify-between', className)}
    >
      {Array.from({ length: cohort.capacity }, (_, index) => (
        <span key={index} className="size-3 shrink-0 rounded-full bg-navy-100 sm:size-4" />
      ))}
    </span>
  );
}
