import { useId } from 'react';

import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ArrowLeftIcon, ArrowRightIcon, ClockIcon } from '@/components/ui/icons';

import { lessonHref, lessonKindLabel } from '../../course-format';
import type { Lesson, Watch } from '../../schemas';
import { canMark, watchHint } from '../../watch-gate';

/**
 * "Mark as watched · Next", "Next lesson", "Unlock the course" (a watched preview whose next lesson
 * is locked) or, on the last one, "Mark as done".
 */
function nextLabel(data: Lesson) {
  const isReading = data.player === null;
  const next = data.next && !data.next.locked ? data.next : null;
  if (data.completed) return next ? 'Next lesson' : data.next ? 'Unlock the course' : undefined;
  const mark = isReading ? 'Mark as done' : 'Mark as watched';
  return next || data.next ? `${mark} · Next` : mark;
}

type LessonHeadingProps = {
  slug: string;
  data: Lesson;
  /** The latest real watching time (from the last save), else the lesson's own. */
  watch: Watch | null | undefined;
  isSaving: boolean;
  onNext: () => void;
};

/** The lesson's title, "Previous", and the next step (off until the video has been watched). */
export function LessonHeading({ slug, data, watch, isSaving, onNext }: LessonHeadingProps) {
  const hintId = useId();
  const header = data.lesson;
  const label = nextLabel(data);
  const isOpen = canMark(data, watch);

  return (
    <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <p className="text-overline text-accent uppercase">
          Lesson {header.number} · {lessonKindLabel(header.kind)} · {header.minutes} min
        </p>
        <h1 className="mt-2 text-h2 text-heading md:text-h1">{header.title}</h1>
      </div>
      <div className="flex shrink-0 flex-col gap-2 md:items-end">
        <div className="flex flex-col-reverse gap-3 md:flex-row">
          {data.previous && !data.previous.locked && (
            <ButtonLink href={lessonHref(slug, data.previous.id)} variant="secondary" size="sm">
              <ArrowLeftIcon className="size-4" />
              Previous
            </ButtonLink>
          )}
          {label && (
            <Button
              size="sm"
              onClick={onNext}
              disabled={!isOpen}
              aria-describedby={isOpen ? undefined : hintId}
              isLoading={isSaving}
              loadingLabel="Saving…"
            >
              {label}
              {(data.next || !data.completed) && <ArrowRightIcon className="size-4" />}
            </Button>
          )}
        </div>
        {!isOpen && watch && (
          <p
            id={hintId}
            role="status"
            className="flex items-center gap-1.5 text-caption text-muted"
          >
            <ClockIcon className="size-4 shrink-0" />
            {watchHint(watch)}
          </p>
        )}
      </div>
    </div>
  );
}
