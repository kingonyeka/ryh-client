'use client';

import { SearchField } from '@/components/ui/SearchField';
import { SegmentedLinks } from '@/components/ui/SegmentedLinks';
import { cn } from '@/lib/utils';

import { LEARN_HREFS, type LearnPlace } from '../learn-links';

export const LEARN_TITLE_ID = 'learn-title';

const PLACES = [
  { label: 'All', href: LEARN_HREFS.all },
  { label: 'Coaching', href: LEARN_HREFS.coaching },
  { label: 'Courses', href: LEARN_HREFS.courses },
] as const;

type LearnHeaderProps = {
  current: LearnPlace;
  /** The course search (All and Courses). */
  search?: { value: string; onChange: (value: string) => void };
  /** Coaching's navy band: light text, and a line saying what coaching is. */
  isOnBrand?: boolean;
};

/** "Learn", the course search and All / Coaching / Courses (LV·01). */
export function LearnHeader({ current, search, isOnBrand = false }: LearnHeaderProps) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h1
          id={LEARN_TITLE_ID}
          className={cn('text-h1-mobile md:text-h1', isOnBrand ? 'text-on-brand' : 'text-heading')}
        >
          Learn
        </h1>
        {isOnBrand && (
          // Round 5: coaching says what it is, so it reads as different from the courses.
          <p className="mt-2 text-body text-on-brand-muted">
            Live group coaching with Dr. Dieter: weekly classes, assignments and quizzes.
          </p>
        )}
      </div>
      <div className="flex flex-col gap-3 md:flex-row">
        {search && (
          <SearchField
            label="Search for courses"
            placeholder="Search for courses"
            value={search.value}
            onChange={(event) => search.onChange(event.target.value)}
            className="md:w-48"
            inputClassName="h-12"
          />
        )}
        <SegmentedLinks
          label="Learn"
          items={PLACES}
          currentHref={LEARN_HREFS[current]}
          tone="solid"
          className="self-start"
        />
      </div>
    </div>
  );
}
