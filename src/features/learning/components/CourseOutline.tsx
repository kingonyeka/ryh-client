'use client';

import { useId, useState } from 'react';

import {
  CheckIcon,
  ChevronDownIcon,
  DocumentIcon,
  LockIcon,
  PlayIcon,
} from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import { courseMeta, formatMinutes, lessonKindLabel, outlineCounts } from '../course-format';
import type { CourseDetail, OutlineLesson } from '../schemas';

/** Modules shown to someone who hasn't got the course; the rest are summed up. */
const PREVIEW_MODULES = 4;

/** A video they may open: it plays at the top of the page (readings open in the lesson player). */
export const isPlayable = (lesson: OutlineLesson) => !lesson.locked && lesson.kind === 'video';

type LessonRowProps = { lesson: OutlineLesson; isPlaying: boolean; onPlay: () => void };

function LessonRow({ lesson, isPlaying, onPlay }: LessonRowProps) {
  const canPlay = isPlayable(lesson);
  const meta = [lessonKindLabel(lesson.kind), lesson.freePreview && 'Free preview']
    .filter(Boolean)
    .join(' · ');
  const icon = lesson.locked ? (
    <LockIcon className="size-5 text-heading" />
  ) : lesson.completed && !isPlaying ? (
    <span className="flex size-6 items-center justify-center rounded-full bg-success-800 text-on-brand">
      <CheckIcon className="size-4" />
    </span>
  ) : lesson.kind === 'reading' ? (
    <DocumentIcon className="size-5 text-heading" />
  ) : (
    <span
      className={cn(
        'flex size-6 items-center justify-center rounded-full text-on-brand',
        isPlaying ? 'bg-primary' : 'bg-brand-deep',
      )}
    >
      <PlayIcon className="size-3" fill="currentColor" />
    </span>
  );
  const body = (
    <>
      <span aria-hidden="true" className="flex size-6 shrink-0 items-center justify-center">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-body text-heading">
          {lesson.number} {lesson.title}
        </span>
        <span className={cn('block text-caption', isPlaying ? 'text-accent' : 'text-muted')}>
          {isPlaying ? `${meta} · Now playing` : meta}
          {lesson.locked && <span className="sr-only"> · Locked</span>}
          {lesson.completed && <span className="sr-only"> · Watched</span>}
        </span>
      </span>
      {lesson.freePreview && !isPlaying && !lesson.completed && (
        <span className="rounded-md bg-orange-100 px-2 py-1 text-caption font-semibold text-accent">
          Preview
        </span>
      )}
      <span className="shrink-0 text-caption text-muted">{formatMinutes(lesson.minutes)}</span>
    </>
  );
  const classes = cn(
    'flex w-full items-center gap-4 rounded-lg px-4 py-3 text-left',
    isPlaying && 'border border-primary bg-orange-50',
  );

  return (
    <li>
      {canPlay && !isPlaying ? (
        <button
          type="button"
          onClick={onPlay}
          className={cn(
            classes,
            'hover:bg-surface focus-visible:outline-2 focus-visible:outline-focus',
          )}
        >
          {body}
        </button>
      ) : (
        <div className={classes} aria-current={isPlaying || undefined}>
          {body}
        </div>
      )}
    </li>
  );
}

type CourseOutlineProps = {
  course: CourseDetail;
  playingId: string | undefined;
  onPlay: (lessonId: string) => void;
};

/** L·A2 "Course content": modules and their lessons; previews play, the rest are locked. */
export function CourseOutline({ course, playingId, onPlay }: CourseOutlineProps) {
  const id = useId();
  const hasAccess = course.access.hasAccess;
  const modules = hasAccess ? course.modules : course.modules.slice(0, PREVIEW_MODULES);
  const hidden = course.modules.length - modules.length;
  const playingModule = course.modules.find((m) => m.lessons.some((l) => l.id === playingId));
  const [openIds, setOpenIds] = useState(
    () => new Set([playingModule?.id ?? course.modules[0]?.id]),
  );
  const isAllOpen = modules.every((module) => openIds.has(module.id));

  function toggle(moduleId: string) {
    setOpenIds((current) => {
      const next = new Set(current);
      if (!next.delete(moduleId)) next.add(moduleId);
      return next;
    });
  }

  return (
    <section aria-labelledby={`${id}-title`} className="mt-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id={`${id}-title`} className="text-h2 text-heading">
            Course content
          </h2>
          <p className="mt-1 text-caption text-muted">
            {courseMeta(outlineCounts(course))}
            {course.freePreviews > 0 && ` · ${course.freePreviews} free previews`}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpenIds(new Set(isAllOpen ? [] : modules.map((module) => module.id)))}
          className="rounded-md px-2 py-1 text-body font-bold text-heading hover:underline focus-visible:outline-2 focus-visible:outline-focus"
        >
          {isAllOpen ? 'Collapse all' : 'Expand all'}
        </button>
      </div>
      <ul className="mt-4 divide-y divide-border overflow-hidden rounded-lg border border-border bg-background">
        {modules.map((module) => {
          const isOpen = openIds.has(module.id);
          const panelId = `${id}-${module.id}`;
          const isLocked = module.lessons.every((lesson) => lesson.locked);
          const lessons = module.lessons.length;
          return (
            <li key={module.id}>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(module.id)}
                className={cn(
                  'flex w-full items-center gap-4 px-5 py-4 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus',
                  isOpen && 'bg-surface',
                )}
              >
                <ChevronDownIcon
                  className={cn('size-5 shrink-0 text-heading', isOpen && 'rotate-180')}
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-body font-bold text-heading">
                    Module {module.number} · {module.title}
                  </span>
                  <span className="block text-caption text-muted">
                    {hasAccess
                      ? `${module.completedLessons}/${lessons} watched`
                      : `${lessons} lessons · ${formatMinutes(module.minutes)}`}
                  </span>
                </span>
                {module.freePreviews > 0 && !hasAccess ? (
                  <span className="rounded-md bg-orange-100 px-2 py-1 text-caption font-semibold text-accent">
                    {module.freePreviews} free {module.freePreviews === 1 ? 'preview' : 'previews'}
                  </span>
                ) : (
                  isLocked && <LockIcon aria-hidden="true" className="size-5 text-heading" />
                )}
              </button>
              <div id={panelId} hidden={!isOpen}>
                <ul className="flex flex-col gap-1 px-3 pb-3">
                  {module.lessons.map((lesson) => (
                    <LessonRow
                      key={lesson.id}
                      lesson={lesson}
                      isPlaying={lesson.id === playingId}
                      onPlay={() => onPlay(lesson.id)}
                    />
                  ))}
                </ul>
              </div>
            </li>
          );
        })}
      </ul>
      {hidden > 0 && (
        <p className="mt-4 rounded-lg border border-border bg-surface px-5 py-4 text-center text-body font-semibold text-heading">
          + {hidden} more {hidden === 1 ? 'module' : 'modules'} · unlock with the course
        </p>
      )}
    </section>
  );
}
