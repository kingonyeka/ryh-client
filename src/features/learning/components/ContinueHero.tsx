import { ButtonLink } from '@/components/ui/ButtonLink';
import { PlayIcon } from '@/components/ui/icons';
import { ProgressBar } from '@/components/ui/ProgressBar';

import { courseHref, lessonHref, lessonKindLabel, progressLine } from '../course-format';
import type { ContinueLesson, CourseCard } from '../schemas';
import { CourseImage } from './CourseImage';

const TITLE_ID = 'learn-continue-title';
const PERCENT = 100;

type ContinueHeroProps = {
  current: ContinueLesson;
  /** The course as the catalogue has it, for its kind and picture. */
  course: CourseCard | undefined;
};

/** L·A7: the lesson they stopped at. */
export function ContinueHero({ current, course }: ContinueHeroProps) {
  const { lesson, progress } = current;
  const href = lessonHref(current.course.slug, lesson.id);
  const details = [
    lesson.module && `Module ${lesson.module.number}`,
    lessonKindLabel(lesson.kind),
    `${lesson.minutes} min`,
  ].filter(Boolean);

  return (
    <section
      aria-labelledby={TITLE_ID}
      className="grid items-center gap-8 rounded-lg bg-brand-deep p-6 md:p-10 lg:grid-cols-[minmax(0,27.5rem)_1fr]"
    >
      <div className="relative aspect-video overflow-hidden rounded-lg">
        <CourseImage
          course={course ?? { kind: 'self_paced', thumbnailUrl: current.course.thumbnailUrl }}
          sizes="(min-width: 1200px) 440px, 100vw"
          priority
        />
        <span
          aria-hidden="true"
          className="absolute top-1/2 left-1/2 flex size-16 -translate-1/2 items-center justify-center rounded-full bg-primary text-on-primary"
        >
          <PlayIcon className="size-6" fill="currentColor" />
        </span>
      </div>
      <div className="min-w-0">
        <p className="inline-block rounded-md bg-brand-raised px-3 py-1 text-caption font-bold text-on-brand uppercase">
          Continue learning
        </p>
        <p className="mt-4 text-body text-on-brand">{current.course.title}</p>
        <h2 id={TITLE_ID} className="mt-3 text-h2 text-on-brand md:text-h1">
          {lesson.number} {lesson.title}
        </h2>
        <p className="mt-3 text-body-sm text-on-brand-muted">{details.join(' · ')}</p>
        <div className="mt-5 flex items-center justify-between gap-4 text-caption font-semibold">
          <span className="text-on-brand">Course progress</span>
          <span className="text-primary">{progressLine(progress)}</span>
        </div>
        <ProgressBar
          value={progress.percent}
          max={PERCENT}
          label="Course progress"
          valueText={progressLine(progress)}
          className="mt-2 bg-on-brand/20"
        />
        <div className="mt-6 flex flex-col gap-3 md:flex-row">
          <ButtonLink href={href}>Continue lesson</ButtonLink>
          <ButtonLink href={courseHref(current.course.slug)} variant="secondary">
            View course content
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
