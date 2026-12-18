'use client';

import { SearchField } from '@/components/ui/SearchField';
import { SegmentedLinks } from '@/components/ui/SegmentedLinks';

import { LEARN_HREFS, type LearnPlace } from '../learn-links';

export const LEARN_TITLE_ID = 'learn-title';

const PLACES = [
  { label: 'All', href: LEARN_HREFS.all },
  { label: 'Courses', href: LEARN_HREFS.courses },
  { label: 'Coaching', href: LEARN_HREFS.coaching },
] as const;

type LearnHeaderProps = {
  current: LearnPlace;
  search: string;
  onSearch: (value: string) => void;
  /** Enter in the search box (the coaching pages send it to the course list). */
  onSubmit?: () => void;
};

/** "Learn", the course search and All / Courses / Coaching (L·A1, CE·01, MT·02). */
export function LearnHeader({ current, search, onSearch, onSubmit }: LearnHeaderProps) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <h1 id={LEARN_TITLE_ID} className="text-h1-mobile text-heading md:text-h1">
        Learn
      </h1>
      <div className="flex flex-col gap-3 md:flex-row">
        <form
          role="search"
          aria-label="Courses"
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit?.();
          }}
        >
          <SearchField
            label="Search for courses"
            placeholder="Search for courses"
            value={search}
            onChange={(event) => onSearch(event.target.value)}
            className="md:w-48"
            inputClassName="h-12"
          />
        </form>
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
