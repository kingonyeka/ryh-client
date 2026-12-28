'use client';

import { useId, useState, type ReactNode } from 'react';

import { SegmentedControl, type SegmentedOption } from '@/components/ui/SegmentedControl';

import { matchesFilter, type ExploreFilter } from '../learn-view';
import type { CourseCard } from '../schemas';
import { ExploreTile } from './CourseTile';

type ExploreSectionProps = {
  id?: string;
  courses: CourseCard[];
  priceOf: (course: CourseCard) => string | undefined;
  /** What to show when nothing is left to list. */
  empty: ReactNode;
};

/** LV·01–08 "Explore courses": the courses they don't have yet. */
export function ExploreSection({ id, courses, priceOf, empty }: ExploreSectionProps) {
  const titleId = useId();
  const [filter, setFilter] = useState<ExploreFilter>('all');
  const shown = courses.filter((course) => matchesFilter(course, filter));
  const options: SegmentedOption<ExploreFilter>[] = [
    { value: 'all', label: `All · ${courses.length}` },
    { value: 'coaching', label: 'Coaching' },
    { value: 'self_paced', label: 'Self-paced' },
    { value: 'short', label: 'Short courses' },
  ];

  return (
    <section id={id} aria-labelledby={titleId} className="mt-10 scroll-mt-24">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-overline text-accent uppercase">Explore more</p>
          <h2 id={titleId} className="mt-2 text-h2 text-heading">
            Explore courses
          </h2>
        </div>
        {courses.length > 1 && (
          <div className="scrollbar-none max-w-full overflow-x-auto">
            <SegmentedControl
              name={`${titleId}-kind`}
              labelledBy={titleId}
              options={options}
              value={filter}
              onChange={setFilter}
              tone="solid"
            />
          </div>
        )}
      </div>
      {shown.length === 0 ? (
        <div className="mt-6">{empty}</div>
      ) : (
        <ul className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-10">
          {shown.map((course) => (
            <ExploreTile key={course.id} course={course} price={priceOf(course)} />
          ))}
        </ul>
      )}
    </section>
  );
}
