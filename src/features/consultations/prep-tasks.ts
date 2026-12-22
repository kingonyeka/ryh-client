import { isReadingKind, type ReadingKind } from '@/features/health';
import { formatDay } from '@/lib/dates';

import { countAnswered } from './intake-answers';
import type { Intake, PrepTask } from './schemas';

// C·A4 "Before your visit": what each row says and what it offers, from the prep task (or the
// intake, shown as one more task).

/** A weigh-in counts in the 12 hours before the visit (prep.service.ts WEIGH_IN_WINDOW). */
export const WEIGH_IN_WINDOW_MS = 12 * 60 * 60 * 1000;

export type TaskAction =
  | { kind: 'reading'; healthKind: ReadingKind }
  | { kind: 'upload' }
  | { kind: 'weigh-in' }
  | { kind: 'tick' }
  | { kind: 'none' };

/** "Mon 8 Feb" for a date without a time. */
const dateOnly = (date: string) => formatDay(`${date}T12:00:00Z`, 'UTC');

/** The grey line under the task. */
export function taskDetail(task: PrepTask, startsAt: string) {
  switch (task.kind) {
    case 'readings':
      return `${task.progress.done} of ${task.progress.of} readings logged`;
    case 'upload':
      return task.dueOn ? `By ${dateOnly(task.dueOn)}` : 'For Dr. Dieter to review';
    case 'weigh_in':
      return `${formatDay(startsAt)} · on the morning of your visit`;
    default:
      return task.doneAt ? `Done ${formatDay(task.doneAt)}` : undefined;
  }
}

/** Is it time for the weigh-in (the 12 hours before the visit)? */
export function isWeighInOpen(startsAt: string, now: Date) {
  const start = Date.parse(startsAt);
  return now.getTime() >= start - WEIGH_IN_WINDOW_MS && now.getTime() <= start;
}

/** What the row offers: a drawer to fill in, a tick, or nothing (done, or not yet). */
export function taskAction(task: PrepTask, startsAt: string, now: Date): TaskAction {
  if (task.kind === 'checkin' || task.kind === 'custom') return { kind: 'tick' };
  if (task.done) return { kind: 'none' };
  if (task.kind === 'readings' && isReadingKind(task.healthKind)) {
    return { kind: 'reading', healthKind: task.healthKind };
  }
  if (task.kind === 'upload') return { kind: 'upload' };
  if (task.kind === 'weigh_in' && isWeighInOpen(startsAt, now)) return { kind: 'weigh-in' };
  return { kind: 'none' };
}

/** The chip once it's done: "Uploaded" for results, else "Done". */
export const doneLabel = (task: PrepTask) => (task.kind === 'upload' ? 'Uploaded' : 'Done');

/** Dr. Dieter's questions as one task: "Answer the 3-question check-in". */
export function intakeTask(intake: Intake) {
  const count = intake.questions.length;
  const answered = countAnswered(intake.questions);
  const done = Boolean(intake.submittedAt);
  return {
    label: count === 1 ? 'Answer the 1-question check-in' : `Answer the ${count}-question check-in`,
    done,
    detail:
      done && intake.submittedAt
        ? `Done ${formatDay(intake.submittedAt)}`
        : `${answered} of ${count} answered`,
  };
}
