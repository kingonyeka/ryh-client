import type { ReactNode } from 'react';

import { ButtonLink } from '@/components/ui/ButtonLink';
import { CheckIcon, PlayIcon } from '@/components/ui/icons';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { formatDayAndMonth } from '@/lib/dates';
import { cn } from '@/lib/utils';

import {
  certificateHref,
  courseHref,
  courseKindLabel,
  courseMeta,
  lessonHref,
  progressLine,
} from '../course-format';
import type { CourseCard, MyCourse } from '../schemas';
import { CourseImage } from './CourseImage';

const PERCENT = 100;
export const TILE_CLASSES =
  'flex min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-background';
const TILE_SIZES = '(min-width: 1200px) 410px, (min-width: 768px) 50vw, 100vw';

/** The picture with its label and play mark (L·M1 cards). */
export function TileImage({ course, label }: { course: CourseCard; label?: ReactNode }) {
  return (
    <div className="relative h-42 shrink-0 overflow-hidden">
      <CourseImage course={course} sizes={TILE_SIZES} />
      {label}
      <span
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 flex size-11 -translate-1/2 items-center justify-center rounded-full bg-background text-primary"
      >
        <PlayIcon className="size-4" fill="currentColor" />
      </span>
    </div>
  );
}

const LABEL_CLASSES =
  'absolute top-3 left-3 flex items-center gap-1 rounded-md px-2 py-1 text-caption font-semibold';

function TileText({ course, isIncluded }: { course: CourseCard; isIncluded?: boolean }) {
  return (
    <>
      <p className="text-overline text-accent uppercase">{courseKindLabel(course, isIncluded)}</p>
      <h3 className="mt-2 text-title text-heading">{course.title}</h3>
      <p className="mt-1 text-caption text-muted">{courseMeta(course)}</p>
    </>
  );
}

type MyCourseTileProps = { course: MyCourse; isInProgram?: boolean };

/** L·A7 / L·M1: a course they're going through, and where to pick it up. */
export function ProgressTile({ course, isInProgram = false }: MyCourseTileProps) {
  const { progress } = course;
  const next = progress.nextLessonId;

  return (
    <li className={TILE_CLASSES}>
      <TileImage
        course={course}
        label={
          <span className={cn(LABEL_CLASSES, 'bg-brand-deep text-on-brand')}>In progress</span>
        }
      />
      <div className="flex flex-1 flex-col p-5">
        <TileText course={course} isIncluded={isInProgram && course.includedWithProgram} />
        <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-5">
          <div className="w-38">
            <ProgressBar
              value={progress.percent}
              max={PERCENT}
              label={`${course.title} progress`}
              valueText={progressLine(progress)}
            />
            <p className="mt-3 text-caption text-muted">{progressLine(progress)}</p>
          </div>
          <ButtonLink
            href={next ? lessonHref(course.slug, next) : courseHref(course.slug)}
            size="sm"
            aria-label={`Continue ${course.title}`}
          >
            Continue
          </ButtonLink>
        </div>
      </div>
    </li>
  );
}

/** L·A8: a course they finished, and its certificate. */
export function CompletedTile({ course, isInProgram = false }: MyCourseTileProps) {
  const finishedAt = course.certificate?.completedAt ?? course.lastActivityAt;

  return (
    <li className={TILE_CLASSES}>
      <TileImage
        course={course}
        label={
          <span className={cn(LABEL_CLASSES, 'bg-success-50 text-success-800')}>
            <CheckIcon className="size-4" />
            Completed
          </span>
        }
      />
      <div className="flex flex-1 flex-col p-5">
        <TileText course={course} isIncluded={isInProgram && course.includedWithProgram} />
        <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-5">
          {finishedAt && (
            <p className="text-caption text-muted">Finished {formatDayAndMonth(finishedAt)}</p>
          )}
          {course.certificate ? (
            <ButtonLink
              href={certificateHref(course.certificate.id)}
              variant="secondary"
              size="sm"
              aria-label={`Certificate for ${course.title}`}
            >
              Certificate
            </ButtonLink>
          ) : (
            <ButtonLink
              href={courseHref(course.slug)}
              variant="secondary"
              size="sm"
              aria-label={`Open ${course.title}`}
            >
              View course
            </ButtonLink>
          )}
        </div>
      </div>
    </li>
  );
}

type ExploreTileProps = { course: CourseCard; price: string | undefined; isInProgram?: boolean };

/** L·A1 "Pick where to start": a course to look at, with its price. */
export function ExploreTile({ course, price, isInProgram = false }: ExploreTileProps) {
  const hasPreview = course.freePreviews > 0;
  const action = course.hasAccess ? 'Start course' : hasPreview ? 'Preview free' : 'View course';

  return (
    <li className={TILE_CLASSES}>
      <TileImage
        course={course}
        label={
          hasPreview && !course.hasAccess ? (
            <span className={cn(LABEL_CLASSES, 'bg-background text-accent')}>Free preview</span>
          ) : undefined
        }
      />
      <div className="flex flex-1 flex-col p-5">
        <TileText course={course} isIncluded={isInProgram && course.includedWithProgram} />
        <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-5">
          {course.hasAccess ? (
            <p className="text-caption font-semibold text-success-800">You have this course</p>
          ) : (
            <p className="text-h2 text-heading">
              {price ?? (course.tier === 'free' ? 'Free' : '')}
            </p>
          )}
          <ButtonLink
            href={courseHref(course.slug)}
            variant="secondary"
            size="sm"
            aria-label={`${action}: ${course.title}`}
          >
            {action}
          </ButtonLink>
        </div>
      </div>
    </li>
  );
}
