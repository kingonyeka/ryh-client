import { cn } from '@/lib/utils';

import { StarIcon } from './icons';

const MAX_STARS = 5;

type StarRatingProps = {
  /** Whole stars out of 5. */
  rating: number;
  className?: string;
};

/** Read-only star rating, announced as "4 out of 5 stars". The stars take the text colour. */
export function StarRating({ rating, className }: StarRatingProps) {
  return (
    <span
      role="img"
      aria-label={`${rating} out of ${MAX_STARS} stars`}
      className={cn('flex gap-1', className)}
    >
      {Array.from({ length: MAX_STARS }, (_, index) => (
        <StarIcon key={index} isFilled={index < rating} className="size-4" />
      ))}
    </span>
  );
}
