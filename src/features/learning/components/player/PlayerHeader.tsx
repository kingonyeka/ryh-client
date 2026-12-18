import Image from 'next/image';

import brandMark from '@/assets/portal/brand-mark.png';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ScoreRing } from '@/components/ui/ScoreRing';

import { courseHref } from '../../course-format';
import type { CourseDetail, Lesson } from '../../schemas';

const PERCENT = 100;

type PlayerHeaderProps = {
  slug: string;
  courseTitle: string | undefined;
  lesson: Lesson['lesson'] | undefined;
  progress: CourseDetail['progress'] | undefined;
};

/** The player's own bar (L·A5): the course, where they are in it, and the way out. */
export function PlayerHeader({ slug, courseTitle, lesson, progress }: PlayerHeaderProps) {
  return (
    <header className="flex min-h-19 items-center gap-4 bg-brand px-4 py-3 md:px-8">
      <Image src={brandMark} alt="" className="hidden size-9 md:block" />
      <div className="min-w-0 flex-1 md:border-l md:border-on-brand/20 md:pl-4">
        <p className="truncate text-body font-bold text-on-brand">{courseTitle ?? 'Course'}</p>
        {lesson?.module && (
          <p className="truncate text-caption text-on-brand-muted">
            Module {lesson.module.number} · {lesson.module.title}
          </p>
        )}
      </div>
      {progress && (
        <p className="hidden items-center gap-3 rounded-lg bg-on-brand/10 px-4 py-2 text-caption font-semibold text-on-brand md:flex">
          <ScoreRing
            value={progress.percent}
            max={PERCENT}
            thickness={14}
            className="size-7"
            trackClassName="text-on-brand/20"
          />
          {progress.percent}% complete · {progress.completedLessons} of {progress.totalLessons}
        </p>
      )}
      <ButtonLink href={courseHref(slug)} variant="secondary" size="sm" className="shrink-0">
        Leave course
      </ButtonLink>
    </header>
  );
}
