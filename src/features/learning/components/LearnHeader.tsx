'use client';

import { BookIcon, UsersIcon } from '@/components/ui/icons';
import { SearchField } from '@/components/ui/SearchField';
import { SegmentedLinks } from '@/components/ui/SegmentedLinks';
import { cn } from '@/lib/utils';

import { LEARN_HREFS, type LearnPlace } from '../learn-links';

export const LEARN_TITLE_ID = 'learn-title';

const PLACES = [
  { label: 'Courses', href: LEARN_HREFS.courses, icon: BookIcon },
  { label: 'Coaching', href: LEARN_HREFS.coaching, icon: UsersIcon },
] as const;

// Each place says what it is, so courses and coaching read as different things (feedback round 5).
const ABOUT: Record<LearnPlace, string> = {
  courses: 'Self-paced video courses. Watch at your own pace, and keep them for life.',
  coaching: 'Live group coaching with Dr. Dieter: weekly classes, assignments and quizzes.',
};

type LearnHeaderProps = {
  current: LearnPlace;
  /** The course search (Courses only). */
  search?: { value: string; onChange: (value: string) => void };
  /** Coaching's navy band: light text. */
  isOnBrand?: boolean;
};

/** "Learn", what this place is, the course search and Courses / Coaching. */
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
        <p className={cn('mt-2 text-body', isOnBrand ? 'text-on-brand-muted' : 'text-muted')}>
          {ABOUT[current]}
        </p>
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
