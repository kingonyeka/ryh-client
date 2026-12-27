'use client';

import Link from 'next/link';

import { PlayCircleIcon } from '@/components/ui/icons';

import type { CourseDetail } from '../schemas';
import { CourseImage } from './CourseImage';

const BUTTON_CLASSES =
  'absolute top-1/2 left-1/2 flex -translate-1/2 items-center gap-3 rounded-md bg-background px-4 py-3 text-body font-bold whitespace-nowrap text-heading shadow-raised press focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

type CourseHeroProps = {
  course: CourseDetail;
  /** Someone without the course: the free preview to play here. */
  preview?: { number: string; onPlay: () => void };
  /** Someone with it: the lesson player at the lesson to start or carry on with. */
  lesson?: { number: string; href: string; isStarted: boolean };
};

/** BC·01–04: the course's picture, with "Play free preview · 1.1" or "Play lesson 1.1" on it. */
export function CourseHero({ course, preview, lesson }: CourseHeroProps) {
  const mark = <PlayCircleIcon aria-hidden="true" className="size-6 text-accent" />;
  return (
    <div className="relative aspect-video overflow-hidden rounded-lg bg-brand-deep">
      <CourseImage course={course} sizes="(min-width: 1200px) 60vw, 100vw" priority />
      {lesson ? (
        <Link href={lesson.href} className={BUTTON_CLASSES}>
          {mark}
          {lesson.isStarted ? 'Continue lesson' : 'Play lesson'} {lesson.number}
        </Link>
      ) : (
        preview && (
          <button type="button" onClick={preview.onPlay} className={BUTTON_CLASSES}>
            {mark}
            Play free preview · {preview.number}
          </button>
        )
      )}
    </div>
  );
}
