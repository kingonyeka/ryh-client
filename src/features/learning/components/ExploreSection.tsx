'use client';

import { useId, useState, type ReactNode } from 'react';

import { SegmentedControl, type SegmentedOption } from '@/components/ui/SegmentedControl';
import { cn } from '@/lib/utils';

import { matchesKind, type KindFilter } from '../learn-view';
import type { CourseCard } from '../schemas';
import { ExploreTile } from './CourseTile';
import { ProgramTile } from './ProgramTile';

export type ProgramOffer = { title: string; meta: string; price: string | undefined };

type ExploreSectionProps = {
  id?: string;
  eyebrow?: string;
  title: string;
  courses: CourseCard[];
  /** The 12-week program's card, for people who aren't in it. */
  program: ProgramOffer | undefined;
  hasFilters: boolean;
  isInProgram: boolean;
  priceOf: (course: CourseCard) => string | undefined;
  /** What to show when nothing is left to list. */
  empty: ReactNode;
};

/** "Pick where to start" (L·A1), "Other courses" (L·A7/A8) and "Explore courses" (L·M1). */
export function ExploreSection({
  id,
  eyebrow,
  title,
  courses,
  program,
  hasFilters,
  isInProgram,
  priceOf,
  empty,
}: ExploreSectionProps) {
  const titleId = useId();
  const [filter, setFilter] = useState<KindFilter>('all');
  const shown = courses.filter((course) => matchesKind(course, filter));
  const showsProgram = program && (filter === 'all' || filter === 'programs');
  const count = courses.length + (program ? 1 : 0);
  const options: SegmentedOption<KindFilter>[] = [
    { value: 'all', label: `All · ${count}` },
    ...(program ? [{ value: 'programs' as const, label: 'Programs' }] : []),
    { value: 'self_paced', label: 'Self-paced' },
    { value: 'short', label: 'Short courses' },
  ];
  const isEmpty = shown.length === 0 && !showsProgram;

  return (
    <section id={id} aria-labelledby={titleId} className="mt-10 scroll-mt-24">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          {eyebrow && <p className="text-overline text-accent uppercase">{eyebrow}</p>}
          <h2 id={titleId} className="mt-2 text-h2 text-heading">
            {title}
          </h2>
        </div>
        {hasFilters && count > 1 && (
          <div className="max-w-full overflow-x-auto">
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
      {isEmpty ? (
        <div className="mt-6">{empty}</div>
      ) : (
        <ul
          className={cn(
            'mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3',
            showsProgram && shown.length >= 3 && 'xl:grid-cols-4',
          )}
        >
          {showsProgram && <ProgramTile {...program} />}
          {shown.map((course) => (
            <ExploreTile
              key={course.id}
              course={course}
              price={priceOf(course)}
              isInProgram={isInProgram}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
