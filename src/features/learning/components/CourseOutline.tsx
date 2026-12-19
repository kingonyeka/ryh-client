'use client';

import { useId, useState } from 'react';

import { ChevronDownIcon, LockIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import { courseMeta, formatMinutes, lessonHref, outlineCounts } from '../course-format';
import type { CourseDetail } from '../schemas';
import { OutlineLessonRow } from './OutlineLessonRow';

/** Modules shown to someone who hasn't got the course; the rest are summed up. */
const PREVIEW_MODULES = 4;

type CourseOutlineProps = {
  course: CourseDetail;
  playingId: string | undefined;
  /** The course page plays previews where it is; the player page leaves this out. */
  onPlay?: (lessonId: string) => void;
  /** The player's side panel: a smaller heading, and no top margin. */
  isCompact?: boolean;
  className?: string;
};

/** L·A2 "Course content": modules and their lessons; previews play, the rest are locked. */
export function CourseOutline({
  course,
  playingId,
  onPlay,
  isCompact = false,
  className,
}: CourseOutlineProps) {
  const id = useId();
  const hasAccess = course.access.hasAccess;
  const modules = hasAccess ? course.modules : course.modules.slice(0, PREVIEW_MODULES);
  const hidden = course.modules.length - modules.length;
  const playingModule = course.modules.find((m) => m.lessons.some((l) => l.id === playingId));
  // Modules start closed (feedback round 5), except the one playing in the lesson player.
  const [openIds, setOpenIds] = useState(() => new Set(playingModule ? [playingModule.id] : []));
  const isAllOpen = modules.every((module) => openIds.has(module.id));

  function toggle(moduleId: string) {
    setOpenIds((current) => {
      const next = new Set(current);
      if (!next.delete(moduleId)) next.add(moduleId);
      return next;
    });
  }

  return (
    <section aria-labelledby={`${id}-title`} className={cn(!isCompact && 'mt-10', className)}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2
            id={`${id}-title`}
            className={isCompact ? 'text-h3 text-heading' : 'text-h2 text-heading'}
          >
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
                    <OutlineLessonRow
                      key={lesson.id}
                      lesson={lesson}
                      isPlaying={lesson.id === playingId}
                      href={lessonHref(course.slug, lesson.id)}
                      onPlay={onPlay && (() => onPlay(lesson.id))}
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
