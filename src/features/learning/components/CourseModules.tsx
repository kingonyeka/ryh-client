'use client';

import Link from 'next/link';
import { useId, useState } from 'react';

import {
  ArrowDownIcon,
  CheckIcon,
  DocumentIcon,
  LockIcon,
  PlayCircleIcon,
} from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import { formatMinutes, lessonHref } from '../course-format';
import type { CourseDetail, OutlineLesson } from '../schemas';
import { isPlayable } from './OutlineLessonRow';

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;
const ACTION_CLASSES =
  'shrink-0 rounded-sm text-caption font-bold text-accent press focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

function LessonMark({ lesson }: { lesson: OutlineLesson }) {
  const Icon = lesson.locked
    ? LockIcon
    : lesson.completed
      ? CheckIcon
      : lesson.kind === 'reading'
        ? DocumentIcon
        : PlayCircleIcon;
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex size-8 shrink-0 items-center justify-center rounded-full',
        lesson.locked
          ? 'bg-slate-100 text-muted'
          : lesson.completed
            ? 'bg-success-50 text-success-800'
            : 'bg-orange-50 text-accent',
      )}
    >
      <Icon className="size-4" />
    </span>
  );
}

type LessonRowProps = {
  lesson: OutlineLesson;
  slug: string;
  hasAccess: boolean;
  isPlaying: boolean;
  onPlay: (lessonId: string) => void;
};

/** One lesson: its number, a "Free preview" chip, the length, and Play / Play preview. */
function LessonRow({ lesson, slug, hasAccess, isPlaying, onPlay }: LessonRowProps) {
  const title = `${lesson.number} ${lesson.title}`;
  function action() {
    if (lesson.locked) return <span className="sr-only">Locked</span>;
    if (isPlaying) return <span className="text-caption font-bold text-accent">Now playing</span>;
    if (!hasAccess && isPlayable(lesson)) {
      return (
        <button
          type="button"
          onClick={() => onPlay(lesson.id)}
          aria-label={`Play preview: ${title}`}
          className={ACTION_CLASSES}
        >
          Play preview
        </button>
      );
    }
    const label = lesson.kind === 'reading' ? 'Read' : 'Play';
    return (
      <Link
        href={lessonHref(slug, lesson.id)}
        aria-label={`${label}: ${title}`}
        className={ACTION_CLASSES}
      >
        {label}
      </Link>
    );
  }

  return (
    <li
      aria-current={isPlaying || undefined}
      className={cn(
        'flex items-center gap-3 px-4 py-3 md:gap-4 md:px-6',
        isPlaying && 'bg-orange-50',
      )}
    >
      <LessonMark lesson={lesson} />
      <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-1">
        <span className={cn('text-body', lesson.locked ? 'text-muted' : 'text-heading')}>
          {title}
        </span>
        {!hasAccess && lesson.freePreview && (
          <span className="rounded-sm bg-success-50 px-2 py-0.5 text-caption font-semibold text-success-800">
            Free preview
          </span>
        )}
        {lesson.completed && <span className="sr-only">Watched</span>}
      </span>
      <span className="shrink-0 text-caption text-muted">{formatMinutes(lesson.minutes)}</span>
      {action()}
    </li>
  );
}

type CourseModulesProps = {
  course: CourseDetail;
  playingId: string | undefined;
  onPlay: (lessonId: string) => void;
};

/** BC·01–04 "Modules and lessons": the first module open, the rest one click away. */
export function CourseModules({ course, playingId, onPlay }: CourseModulesProps) {
  const id = useId();
  const hasAccess = course.access.hasAccess;
  const firstId = course.modules[0]?.id;
  const playingModule = course.modules.find((m) => m.lessons.some((l) => l.id === playingId));
  const [openIds, setOpenIds] = useState(
    () => new Set([firstId, playingModule?.id].filter((value): value is string => Boolean(value))),
  );

  function toggle(moduleId: string) {
    setOpenIds((current) => {
      const next = new Set(current);
      if (!next.delete(moduleId)) next.add(moduleId);
      return next;
    });
  }

  return (
    <section
      aria-labelledby={`${id}-title`}
      className="overflow-hidden rounded-lg border border-border bg-background"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-6 md:px-6">
        <h2 id={`${id}-title`} className="text-h3 text-heading">
          Modules and lessons
        </h2>
        <p className="text-body text-muted">
          {plural(course.lessons, 'lesson')} · {formatMinutes(course.minutes)}
        </p>
      </div>
      <ul className="divide-y divide-border border-t border-border">
        {course.modules.map((module) => {
          const isOpen = openIds.has(module.id);
          const panelId = `${id}-${module.id}`;
          const isLocked = module.lessons.every((lesson) => lesson.locked);
          const count = plural(module.lessons.length, 'lesson');
          return (
            <li key={module.id}>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(module.id)}
                className="flex w-full items-center gap-3 bg-surface px-4 py-4 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus md:gap-4 md:px-6"
              >
                <span className="min-w-0 flex-1 text-title text-heading">
                  Module {module.number} · {module.title}
                </span>
                <span className="shrink-0 text-caption text-muted">
                  {isOpen ? count : `${count} · ${formatMinutes(module.minutes)}`}
                </span>
                {isLocked && (
                  <>
                    <LockIcon aria-hidden="true" className="size-4 shrink-0 text-heading" />
                    <span className="sr-only">Locked</span>
                  </>
                )}
                <ArrowDownIcon aria-hidden="true" className="size-4 shrink-0 text-heading" />
              </button>
              <ul id={panelId} hidden={!isOpen} className="py-2">
                {module.lessons.map((lesson) => (
                  <LessonRow
                    key={lesson.id}
                    lesson={lesson}
                    slug={course.slug}
                    hasAccess={hasAccess}
                    isPlaying={lesson.id === playingId}
                    onPlay={onPlay}
                  />
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
