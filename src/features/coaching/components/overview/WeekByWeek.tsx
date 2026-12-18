'use client';

import { useState } from 'react';

import type { BadgeTone } from '@/components/ui/Badge';
import type { Enrolment, ProgramWeek } from '@/features/enrollment';
import { formatDay } from '@/lib/dates';
import { cn } from '@/lib/utils';

import { dayAndTime } from '../../format';
import { Card, Pill, WeekBadge, type WeekTone } from '../shared/parts';

const WEEKS_SHOWN = 6;

type Mark = { tone: BadgeTone; text: string };

const LIVE: Record<string, Mark> = {
  attended: { tone: 'success', text: 'Live · Attended' },
  watched_replay: { tone: 'success', text: 'Live · Watched replay' },
  missed: { tone: 'neutral', text: 'Live · Missed' },
  cancelled: { tone: 'neutral', text: 'Live · Cancelled' },
  live: { tone: 'error', text: 'Live · Now' },
  tonight: { tone: 'error', text: 'Live · Tonight' },
  upcoming: { tone: 'neutral', text: 'Live · Upcoming' },
};

function assignmentMark(assignment: ProgramWeek['assignment']): Mark | undefined {
  if (!assignment) return undefined;
  switch (assignment.status) {
    case 'reviewed':
      return { tone: 'success', text: 'Assignment · Reviewed' };
    case 'submitted':
      return { tone: 'info', text: 'Assignment · Submitted' };
    case 'due':
      return {
        tone: 'accent',
        text: assignment.dueAt
          ? `Assignment · Due ${formatDay(assignment.dueAt)}`
          : 'Assignment · Due',
      };
    default:
      return { tone: 'neutral', text: 'Assignment · Opens with week' };
  }
}

function quizMark(quiz: ProgramWeek['quiz']): Mark | undefined {
  if (!quiz || quiz.status === 'opens_with_week') return undefined;
  if (quiz.status === 'open') return { tone: 'info', text: 'Quiz open' };
  const score = quiz.scorePercent ?? 0;
  return quiz.status === 'passed'
    ? { tone: 'success', text: `Quiz ${score}%` }
    : { tone: 'warning', text: `Quiz ${score}% · retake` };
}

function weekTone(week: ProgramWeek, current: number): WeekTone {
  if (week.week === current) return 'now';
  return week.week < current ? 'done' : 'later';
}

/** "Week by week" (MT·02): each week's class, assignment and quiz. */
export function WeekByWeek({ enrolment }: { enrolment: Enrolment }) {
  const [isAll, setIsAll] = useState(false);
  const current = enrolment.progress.started ? enrolment.progress.week : 0;
  const weeks = enrolment.weeks.filter(({ week }) => week > 0);
  const shown = isAll ? weeks : weeks.slice(0, WEEKS_SHOWN);

  return (
    <Card labelledBy="week-by-week-title">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="week-by-week-title" className="text-h3 text-heading">
          Week by week
        </h2>
        <p className="text-caption text-muted">
          Each week: 1 live class, lessons, 1 assignment and 1 quiz
        </p>
      </div>
      <ol className="mt-5 divide-y divide-border border-t border-border">
        {shown.map((week) => {
          const tone = weekTone(week, current);
          const marks = [LIVE[week.live], assignmentMark(week.assignment), quizMark(week.quiz)];
          return (
            <li
              key={week.week}
              aria-current={tone === 'now' ? 'step' : undefined}
              className={cn(
                'flex flex-col gap-3 px-3 py-4 md:flex-row md:items-center',
                tone === 'now' && 'rounded-md bg-orange-50',
              )}
            >
              <div className="flex min-w-0 flex-1 items-center gap-4">
                <WeekBadge week={week.week} tone={tone} />
                <div className="min-w-0">
                  <h3
                    className={cn(
                      'text-body font-semibold',
                      tone === 'later' ? 'text-muted' : 'text-heading',
                    )}
                  >
                    <span className="sr-only">Week {week.week}: </span>
                    {week.title}
                  </h3>
                  {week.classAt && (
                    <p className="mt-1 text-caption text-muted">{dayAndTime(week.classAt)}</p>
                  )}
                </div>
              </div>
              <ul className="flex flex-wrap gap-2 md:justify-end">
                {marks
                  .filter((mark): mark is Mark => Boolean(mark))
                  .map((mark) => (
                    <li key={mark.text}>
                      <Pill tone={mark.tone}>{mark.text}</Pill>
                    </li>
                  ))}
              </ul>
            </li>
          );
        })}
      </ol>
      {weeks.length > WEEKS_SHOWN && (
        <button
          type="button"
          aria-expanded={isAll}
          onClick={() => setIsAll((value) => !value)}
          className="mt-4 press px-3 text-body font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          {isAll ? 'Show fewer weeks' : `Show all ${weeks.length} weeks`}
        </button>
      )}
    </Card>
  );
}
