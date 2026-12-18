import { useId } from 'react';

import { cn } from '@/lib/utils';

import type { CourseCard, MyCourse } from '../schemas';
import { CompletedTile, ProgressTile } from './CourseTile';
import { PairsWellCard } from './PairsWellCard';

type YourCoursesProps = {
  eyebrow?: string;
  title: string;
  courses: MyCourse[];
  isInProgram: boolean;
  pairsWell: CourseCard | undefined;
  pairsWellPrice: string | undefined;
};

/** "Continue learning" (L·M1), "In progress" (L·A7) or "Completed" (L·A8). */
export function YourCourses({
  eyebrow,
  title,
  courses,
  isInProgram,
  pairsWell,
  pairsWellPrice,
}: YourCoursesProps) {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className="mt-10">
      {eyebrow && <p className="text-overline text-accent uppercase">{eyebrow}</p>}
      <h2 id={titleId} className="mt-2 text-h2 text-heading">
        {title}
      </h2>
      <ul
        className={cn(
          'mt-6 grid gap-6 md:grid-cols-2',
          pairsWell && 'lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]',
        )}
      >
        {courses.map((course) =>
          course.progress.finished ? (
            <CompletedTile key={course.id} course={course} isInProgram={isInProgram} />
          ) : (
            <ProgressTile key={course.id} course={course} isInProgram={isInProgram} />
          ),
        )}
        {pairsWell && <PairsWellCard course={pairsWell} price={pairsWellPrice} />}
      </ul>
    </section>
  );
}
