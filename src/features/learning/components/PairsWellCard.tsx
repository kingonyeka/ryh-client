import { useId } from 'react';

import { ButtonLink } from '@/components/ui/ButtonLink';

import { courseHref } from '../course-format';
import type { CourseCard } from '../schemas';
import { CourseImage } from './CourseImage';

type PairsWellCardProps = { course: CourseCard; price: string | undefined };

/** L·M2 / L·A7 / L·A8: one more course, beside the member's only one. */
export function PairsWellCard({ course, price }: PairsWellCardProps) {
  const titleId = useId();
  const hasPreview = course.freePreviews > 0;

  return (
    <li
      aria-labelledby={titleId}
      className="flex min-w-0 flex-col gap-6 overflow-hidden rounded-lg bg-brand p-6 md:flex-row md:items-center"
    >
      <div className="flex-1 md:pl-2">
        <p className="text-overline text-primary uppercase">Pairs well</p>
        <h3 id={titleId} className="mt-4 text-h3 text-on-brand">
          {course.title}
        </h3>
        {course.subtitle && (
          <p className="mt-3 max-w-96 text-body-sm text-on-brand-muted">{course.subtitle}</p>
        )}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <ButtonLink
            href={courseHref(course.slug)}
            variant="secondary"
            size="sm"
            aria-label={`${hasPreview ? 'Preview free' : 'View course'}: ${course.title}`}
          >
            {hasPreview ? 'Preview free' : 'View course'}
          </ButtonLink>
          {price && <p className="text-body font-bold text-on-brand">{price}</p>}
        </div>
      </div>
      <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-lg md:aspect-auto md:h-72 md:w-63">
        <CourseImage course={course} sizes="(min-width: 768px) 252px, 100vw" />
      </div>
    </li>
  );
}
