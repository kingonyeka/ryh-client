import Link from 'next/link';

import { StarIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import { reviewHref } from '../visit-state';

const STARS = [1, 2, 3, 4, 5] as const;

type RateStarsCardProps = {
  bookingId: string;
  title: string;
  detail: string;
  className?: string;
};

/**
 * P2·31's "How was your call?", and Home's "How was your visit?": one tap on a star opens the
 * rating (RV·01) with those stars picked.
 */
export function RateStarsCard({ bookingId, title, detail, className }: RateStarsCardProps) {
  const titleId = `rate-${bookingId}-title`;
  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        'flex flex-col gap-4 rounded-lg border border-border bg-background p-5 text-left sm:flex-row sm:items-center sm:justify-between md:px-7 md:py-6',
        className,
      )}
    >
      <div>
        <h2 id={titleId} className="text-body-lg font-bold text-heading">
          {title}
        </h2>
        <p className="text-caption text-muted">{detail}</p>
      </div>
      <ul className="flex gap-1.5 md:gap-3">
        {STARS.map((stars) => (
          <li key={stars}>
            <Link
              href={reviewHref(bookingId, stars)}
              aria-label={stars === 1 ? 'Rate it 1 star' : `Rate it ${stars} stars`}
              className="flex size-10 press items-center justify-center rounded-full border border-border-field text-warning-400 hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus md:size-14"
            >
              <StarIcon className="size-5 md:size-6" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
