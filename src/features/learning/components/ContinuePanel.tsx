import Link from 'next/link';

import { PlayIcon } from '@/components/ui/icons';

import type { CourseDetail } from '../schemas';
import { CourseImage } from './CourseImage';

type ContinuePanelProps = { course: CourseDetail; href: string | undefined };

/** The top of the course page once it's theirs: the course's picture, opening the lesson player. */
export function ContinuePanel({ course, href }: ContinuePanelProps) {
  const isStarted = (course.progress?.completedLessons ?? 0) > 0;
  const label = isStarted ? 'Continue the course' : 'Start the course';
  const picture = (
    <>
      <CourseImage course={course} sizes="(min-width: 1200px) 868px, 100vw" priority />
      <span className="absolute inset-0 bg-brand-deep/40" />
      {href && (
        <span className="absolute top-1/2 left-1/2 flex -translate-1/2 items-center gap-2 rounded-md bg-primary px-5 py-3 text-body font-bold text-on-primary">
          <PlayIcon className="size-4" fill="currentColor" />
          {label}
        </span>
      )}
    </>
  );

  return href ? (
    <Link
      href={href}
      className="relative block aspect-video press overflow-hidden rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
    >
      {picture}
    </Link>
  ) : (
    <div className="relative aspect-video overflow-hidden rounded-lg">{picture}</div>
  );
}
