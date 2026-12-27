import Link from 'next/link';
import type { ReactNode } from 'react';

import { ButtonLink } from '@/components/ui/ButtonLink';
import { CheckCircleIcon, LockIcon, VideoIcon } from '@/components/ui/icons';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { formatDate } from '@/lib/dates';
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
const TILE_CLASSES =
  'flex min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-background';
const TILE_SIZES = '(min-width: 1200px) 400px, (min-width: 768px) 50vw, 100vw';
const LABEL_CLASSES =
  'absolute top-3 left-3 flex items-center gap-1 rounded-sm px-2 py-1 text-eyebrow';
const BUTTON_CLASSES = 'w-46 shrink-0';

/** The tile's picture with its label; a plain panel with the title when the course has none. */
function TileImage({ course, label }: { course: CourseCard; label?: ReactNode }) {
  return (
    <div className="relative h-45 shrink-0 overflow-hidden bg-surface">
      {course.thumbnailUrl ? (
        <CourseImage course={course} sizes={TILE_SIZES} />
      ) : (
        <div className="flex h-full flex-col items-center justify-center gap-4">
          <span
            aria-hidden="true"
            className="flex size-13 items-center justify-center rounded-full bg-background text-heading"
          >
            <VideoIcon className="size-5" />
          </span>
          <span aria-hidden="true" className="text-body-sm text-heading">
            {course.title}
          </span>
        </div>
      )}
      {label}
    </div>
  );
}

const LABELS = {
  progress: { text: 'In progress', classes: 'bg-brand-deep text-on-brand' },
  completed: { text: 'Completed', classes: 'bg-success-50 text-success-800' },
  locked: { text: 'Locked', classes: 'bg-background text-heading' },
  free: { text: 'Free', classes: 'bg-primary text-on-primary' },
  included: { text: 'Included with your program', classes: 'bg-background text-heading' },
} as const;

function Label({ kind }: { kind: keyof typeof LABELS }) {
  const { text, classes } = LABELS[kind];
  return (
    <span className={cn(LABEL_CLASSES, classes)}>
      {kind === 'completed' && <CheckCircleIcon className="size-3.5" />}
      {kind === 'locked' && <LockIcon className="size-3.5" />}
      {text}
    </span>
  );
}

function TileText({ course }: { course: CourseCard }) {
  return (
    <>
      <p className="text-eyebrow text-accent uppercase">{courseKindLabel(course)}</p>
      <h3 className="mt-2 text-title text-heading">{course.title}</h3>
      {course.subtitle && <p className="mt-2 text-caption text-muted">{course.subtitle}</p>}
      <p className="mt-2 text-caption text-muted">{courseMeta(course)}</p>
    </>
  );
}

function Tile({
  course,
  label,
  children,
}: {
  course: CourseCard;
  label?: ReactNode;
  children: ReactNode;
}) {
  return (
    <li className={TILE_CLASSES}>
      <TileImage course={course} label={label} />
      <div className="flex flex-1 flex-col p-5">
        <TileText course={course} />
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
          {children}
        </div>
      </div>
    </li>
  );
}

/** LV·01: a course they're going through, and where to pick it up. */
export function ProgressTile({ course }: { course: MyCourse }) {
  const { progress } = course;
  const next = progress.nextLessonId;

  return (
    <Tile course={course} label={<Label kind="progress" />}>
      <div className="w-40">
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
        className={BUTTON_CLASSES}
        aria-label={`Continue ${course.title}`}
      >
        Continue
      </ButtonLink>
    </Tile>
  );
}

/** LV·02: a course they finished, and its certificate. */
export function CompletedTile({ course }: { course: MyCourse }) {
  const finishedAt = course.completedAt ?? course.certificate?.completedAt ?? course.lastActivityAt;

  return (
    <Tile course={course} label={<Label kind="completed" />}>
      {finishedAt && <p className="text-caption text-muted">Completed {formatDate(finishedAt)}</p>}
      <Link
        href={course.certificate ? certificateHref(course.certificate.id) : courseHref(course.slug)}
        aria-label={`${course.certificate ? 'View certificate' : 'View course'}: ${course.title}`}
        className="rounded-sm text-caption font-semibold text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        {course.certificate ? 'View certificate' : 'View course'}
      </Link>
    </Tile>
  );
}

/** LV·03: a course they have but haven't opened yet. */
export function NotStartedTile({ course }: { course: MyCourse }) {
  const isIncluded = course.accessSource === 'program';
  const first = course.progress.nextLessonId;

  return (
    <Tile course={course} label={isIncluded ? <Label kind="included" /> : undefined}>
      <p className="text-caption text-muted">
        {isIncluded ? 'Included with your program' : 'Not started yet'}
      </p>
      <ButtonLink
        href={first ? lessonHref(course.slug, first) : courseHref(course.slug)}
        variant="secondary"
        size="sm"
        className={BUTTON_CLASSES}
        aria-label={`Start course: ${course.title}`}
      >
        Start course
      </ButtonLink>
    </Tile>
  );
}

type ExploreTileProps = { course: CourseCard; price: string | undefined };

/** LV·01 "Explore courses": a course to look at, with its price. */
export function ExploreTile({ course, price }: ExploreTileProps) {
  const isFree = course.tier === 'free';
  const action = course.hasAccess ? 'Start course' : isFree ? 'Start free' : 'View course';

  return (
    <Tile
      course={course}
      label={
        isFree ? <Label kind="free" /> : course.hasAccess ? undefined : <Label kind="locked" />
      }
    >
      {isFree ? (
        <p className="text-h3 text-heading">Free</p>
      ) : course.hasAccess ? (
        <p className="text-caption font-semibold text-success-800">You have this course</p>
      ) : (
        <p className="flex items-center gap-2 text-h3 text-heading">
          {price && <LockIcon className="size-4 text-muted" />}
          {price}
        </p>
      )}
      <ButtonLink
        href={courseHref(course.slug)}
        variant="secondary"
        size="sm"
        className={BUTTON_CLASSES}
        aria-label={`${action}: ${course.title}`}
      >
        {action}
      </ButtonLink>
    </Tile>
  );
}
