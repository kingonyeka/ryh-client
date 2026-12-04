import { cn } from '@/lib/utils';

import { StarIcon } from './icons';

const MAX_STARS = 5;

type StarRatingProps = {
  /** Whole stars out of 5. */
  rating: number;
  /** Outline stars throughout (the coaching quote card) instead of solid earned stars. */
  isOutlined?: boolean;
  /** Each star's size (default 16px). */
  starClassName?: string;
  className?: string;
};

/** Read-only star rating, announced as "4 out of 5 stars". The stars take the text colour. */
export function StarRating({
  rating,
  isOutlined = false,
  starClassName = 'size-4',
  className,
}: StarRatingProps) {
  return (
    <span
      role="img"
      aria-label={`${rating} out of ${MAX_STARS} stars`}
      className={cn('flex gap-1', className)}
    >
      {Array.from({ length: MAX_STARS }, (_, index) => (
        <StarIcon key={index} isFilled={!isOutlined && index < rating} className={starClassName} />
      ))}
    </span>
  );
}
