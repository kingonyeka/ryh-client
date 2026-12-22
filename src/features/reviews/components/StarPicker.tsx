import { useId } from 'react';

import { StarIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import { MAX_STARS } from '../draft';

type StarPickerProps = {
  rating: number;
  onChange: (rating: number) => void;
  /** Names the group, e.g. the question above it. */
  labelledBy: string;
  describedBy?: string;
};

/**
 * RV·01's five stars: native radios drawn as stars, so arrow keys move between them and screen
 * readers announce "4 stars, 4 of 5". Every star up to the chosen one fills.
 */
export function StarPicker({ rating, onChange, labelledBy, describedBy }: StarPickerProps) {
  const name = useId();
  return (
    <div
      role="radiogroup"
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      className="flex gap-1 md:gap-4"
    >
      {Array.from({ length: MAX_STARS }, (_, index) => {
        const value = index + 1;
        return (
          <label key={value} className="relative">
            <input
              type="radio"
              name={name}
              value={value}
              checked={rating === value}
              onChange={() => onChange(value)}
              aria-label={value === 1 ? '1 star' : `${value} stars`}
              className="peer sr-only"
            />
            <span
              className={cn(
                'flex size-10 press items-center justify-center rounded-md hover:bg-action-hover md:size-12',
                'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus',
                value <= rating ? 'text-primary' : 'text-subtle',
              )}
            >
              <StarIcon isFilled={value <= rating} className="size-8 md:size-9" />
            </span>
          </label>
        );
      })}
    </div>
  );
}
