'use client';

import { useState, type ReactNode } from 'react';

import { Button } from '@/components/ui/Button';
import { SearchField } from '@/components/ui/SearchField';

import { COURSE_CARDS, COURSES_HERO } from '../../content/courses';
import { filterCourses } from '../../filter-courses';

import { CourseCard } from './CourseCard';

const GRID_TITLE_ID = 'all-courses-title';

/**
 * Frame 04's top half: the heading with the search, the featured course, and the cards the search
 * narrows down.
 */
export function CourseBrowser({ featured }: { featured: ReactNode }) {
  const [query, setQuery] = useState('');
  const courses = filterCourses(COURSE_CARDS, query);

  return (
    <section className="bg-surface">
      <div className="mx-auto max-w-360 px-6 pt-16 pb-16 md:px-10 lg:px-20 lg:pt-20 lg:pb-10 3xl:max-w-400">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-160">
            <h1 className="text-display text-foreground md:text-display-d3">
              {COURSES_HERO.title}
            </h1>
            <p className="mt-5 max-w-148 text-body-md text-muted">{COURSES_HERO.intro}</p>
          </div>
          <SearchField
            label={COURSES_HERO.searchLabel}
            placeholder={COURSES_HERO.searchPlaceholder}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="w-full shrink-0 lg:w-71"
            inputClassName="pr-2 pl-12 text-body-sm"
          />
        </div>

        {featured}

        <h2 id={GRID_TITLE_ID} className="mt-20 text-h2 text-foreground lg:mt-28">
          All courses &amp; programs
        </h2>
        <div aria-labelledby={GRID_TITLE_ID} role="region">
          {courses.length > 0 ? (
            <ul className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
              {courses.map((course) => (
                <li key={course.id}>
                  <CourseCard course={course} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-8 rounded-xl border border-border bg-background p-8 text-center">
              <p className="text-body-md text-action-text">
                No courses match &ldquo;{query.trim()}&rdquo;.
              </p>
              <Button variant="tertiary" size="sm" className="mt-3" onClick={() => setQuery('')}>
                Clear search
              </Button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
