import { assignmentHref, COACHING_HREFS, quizHref, replayHref } from '@/features/coaching';
import type { Enrolment, WeekTask } from '@/features/enrollment';
import { classHref } from '@/features/learning';

/** A row of "Today & this week", and where it opens (newest fixes: "no longer static"). */
export type WeekTaskRow = WeekTask & { href: string; isMissed: boolean };

const LESSONS = 'lessons';
const LIVE = 'live';
const ASSIGNMENT = 'assignment';
const QUIZ = 'quiz';

/**
 * This week's tasks with a link each: the lessons (the program's overview), the class (its
 * lobby, or the replay once it's over and was missed), the assignment and the quiz. A week with
 * no lessons doesn't ask to watch "0 lessons".
 */
export function weekTaskRows(enrolment: Enrolment, now: Date): WeekTaskRow[] {
  const week = enrolment.progress.week;
  const thisWeek = enrolment.weeks.find((item) => item.week === week);
  const sessionId = enrolment.thisWeek?.session?.id ?? thisWeek?.sessionId ?? undefined;
  const lessonCount = thisWeek?.lessons.length;

  return (enrolment.thisWeek?.todo ?? []).flatMap((task) => {
    switch (task.kind) {
      case LESSONS:
        if (lessonCount === 0) return [];
        return [
          {
            ...task,
            detail: lessonCount === 1 ? '1 lesson' : task.detail,
            href: COACHING_HREFS.overview,
            isMissed: false,
          },
        ];
      case LIVE: {
        const isOver = task.at ? Date.parse(task.at) < now.getTime() : false;
        const isMissed = isOver && !task.done;
        if (!sessionId) return [{ ...task, href: COACHING_HREFS.schedule, isMissed }];
        return [{ ...task, href: isOver ? replayHref(sessionId) : classHref(sessionId), isMissed }];
      }
      case ASSIGNMENT:
        return [{ ...task, href: assignmentHref(week), isMissed: false }];
      case QUIZ:
        return [{ ...task, href: quizHref(week), isMissed: false }];
      default:
        return [{ ...task, href: COACHING_HREFS.overview, isMissed: false }];
    }
  });
}
