import { ApiError } from '@/lib/api-client';

import type { Lesson, Watch } from './schemas';

/** `409` from "Mark as watched" before the video has been watched once (with what's left). */
export const LESSON_NOT_WATCHED = 'lesson_not_watched';

const SECONDS_PER_MINUTE = 60;

/** What's left to watch from a `409 lesson_not_watched`, or undefined for any other error. */
export function watchFromError(error: unknown): Watch | undefined {
  if (!(error instanceof ApiError) || error.code !== LESSON_NOT_WATCHED) return undefined;
  const { watchedSeconds, requiredSeconds, remainingSeconds } = error.problem;
  if (typeof remainingSeconds !== 'number') return undefined;
  return {
    watchedSeconds: typeof watchedSeconds === 'number' ? watchedSeconds : 0,
    requiredSeconds: typeof requiredSeconds === 'number' ? requiredSeconds : remainingSeconds,
    remainingSeconds,
    canMarkWatched: false,
  };
}

/**
 * Whether "Mark as watched" can be pressed. Readings, lessons already done and an API that sends
 * no `watch` (signed-out previews) keep it on; the server still has the last word.
 */
export function canMark(lesson: Lesson, watch: Watch | null | undefined) {
  if (lesson.completed || lesson.player === null || !watch) return true;
  return watch.canMarkWatched;
}

/** "Watch 4 more minutes to finish" (rounded up), or the last minute's wording. */
export function watchHint(watch: Watch) {
  const minutes = Math.ceil(watch.remainingSeconds / SECONDS_PER_MINUTE);
  if (minutes <= 1) return 'Watch to the end to finish: about a minute to go.';
  return `Watch ${minutes} more minutes to finish.`;
}
