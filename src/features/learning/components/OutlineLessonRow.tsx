import Link from 'next/link';

import { CheckIcon, DocumentIcon, LockIcon, PlayIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import { formatMinutes, lessonKindLabel } from '../course-format';
import type { OutlineLesson } from '../schemas';

/** A video they may open; on the course page a preview plays at the top. */
export const isPlayable = (lesson: OutlineLesson) => !lesson.locked && lesson.kind === 'video';

const LINK_CLASSES =
  'hover:bg-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus';

function RowIcon({ lesson, isPlaying }: { lesson: OutlineLesson; isPlaying: boolean }) {
  if (lesson.locked) return <LockIcon className="size-5 text-heading" />;
  if (lesson.completed && !isPlaying) {
    return (
      <span className="flex size-6 items-center justify-center rounded-full bg-success-800 text-on-brand">
        <CheckIcon className="size-4" />
      </span>
    );
  }
  if (lesson.kind === 'reading') return <DocumentIcon className="size-5 text-heading" />;
  return (
    <span
      className={cn(
        'flex size-6 items-center justify-center rounded-full text-on-brand',
        isPlaying ? 'bg-primary' : 'bg-brand-deep',
      )}
    >
      <PlayIcon className="size-3" fill="currentColor" />
    </span>
  );
}

type OutlineLessonRowProps = {
  lesson: OutlineLesson;
  isPlaying: boolean;
  /** The lesson player, for every lesson they may open. */
  href: string;
  /** Plays it on this page instead (the course page's previews). */
  onPlay: (() => void) | undefined;
};

/** One lesson in "Course content": playing, locked, or a way to open it. */
export function OutlineLessonRow({ lesson, isPlaying, href, onPlay }: OutlineLessonRowProps) {
  const meta = [lessonKindLabel(lesson.kind), lesson.freePreview && 'Free preview']
    .filter(Boolean)
    .join(' · ');
  const body = (
    <>
      <span aria-hidden="true" className="flex size-6 shrink-0 items-center justify-center">
        <RowIcon lesson={lesson} isPlaying={isPlaying} />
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
      {isPlaying || lesson.locked ? (
        <div className={classes} aria-current={isPlaying || undefined}>
          {body}
        </div>
      ) : onPlay && isPlayable(lesson) ? (
        <button type="button" onClick={onPlay} className={cn(classes, LINK_CLASSES)}>
          {body}
        </button>
      ) : (
        <Link href={href} className={cn(classes, LINK_CLASSES)}>
          {body}
        </Link>
      )}
    </li>
  );
}
