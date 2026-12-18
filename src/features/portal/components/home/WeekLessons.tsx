import { Badge } from '@/components/ui/Badge';
import { CheckIcon } from '@/components/ui/icons';
import type { ProgramWeek } from '@/features/enrollment';
import { cn } from '@/lib/utils';

import { UPCOMING_PAGES } from '../../constants';
import { PortalAction } from './PortalAction';

const TITLE_ID = 'week-lessons-title';
const PILL = 'rounded-full px-3 py-1 font-semibold';
const ROW = 'flex min-h-17 items-center gap-4 rounded-lg border px-3 py-3 md:px-4';
const MARKER =
  'flex size-7 shrink-0 items-center justify-center rounded-full text-caption font-bold';

const QUIZ_STATUS: Record<string, { label: string; detail: string }> = {
  open: { label: 'Open', detail: 'Ready when you are' },
  passed: { label: 'Passed', detail: 'Well done' },
  not_passed: { label: 'Try again', detail: 'Retake it as often as you like' },
};
const QUIZ_LOCKED = { label: 'Locked', detail: 'Opens with the week' };

type LessonRowProps = {
  lesson: ProgramWeek['lessons'][number];
  number: number;
  /** The first lesson not watched yet, picked out in orange. */
  isNext: boolean;
  isOpen: boolean;
};

function LessonRow({ lesson, number, isNext, isOpen }: LessonRowProps) {
  return (
    <li className={cn(ROW, isNext ? 'border-accent bg-accent-subtle' : 'border-transparent')}>
      <span
        aria-hidden="true"
        className={cn(
          MARKER,
          'bg-surface text-muted',
          isNext && 'bg-primary text-on-primary',
          lesson.watched && 'bg-success-50 text-success-800',
        )}
      >
        {lesson.watched ? <CheckIcon className="size-4" /> : number}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-body font-semibold text-heading">{lesson.title}</span>
        <span className="block text-caption text-muted">
          {lesson.videoId ? 'Video' : 'Reading'} · {lesson.minutes} min
        </span>
      </span>
      {lesson.watched && (
        <Badge tone="success" className={PILL}>
          Done
        </Badge>
      )}
      {!lesson.watched && isOpen && (
        <PortalAction
          href={UPCOMING_PAGES.programLesson}
          variant={isNext ? 'primary' : 'tertiary'}
          className="h-10 px-4 md:px-5"
        >
          Start
        </PortalAction>
      )}
    </li>
  );
}

function QuizRow({ quiz }: { quiz: NonNullable<ProgramWeek['quiz']> }) {
  const { label, detail } = QUIZ_STATUS[quiz.status] ?? QUIZ_LOCKED;

  return (
    <li className={cn(ROW, 'border-transparent')}>
      <span aria-hidden="true" className={cn(MARKER, 'bg-surface')}>
        <span className="size-1.5 rounded-full bg-slate-700" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-body font-semibold text-muted">Quiz: {quiz.title}</span>
        <span className="block text-caption text-muted">{detail}</span>
      </span>
      <Badge tone={quiz.status === 'passed' ? 'success' : 'neutral'} className={PILL}>
        {label}
      </Badge>
    </li>
  );
}

/** D·02: this week's lessons, with the next one to watch picked out, and the quiz. */
export function WeekLessons({ week }: { week: ProgramWeek }) {
  const { lessons, quiz, contentOpen } = week;
  const done = lessons.filter((lesson) => lesson.watched).length;
  const nextIndex = contentOpen ? lessons.findIndex((lesson) => !lesson.watched) : -1;

  return (
    <section
      aria-labelledby={TITLE_ID}
      className="min-w-0 rounded-lg border border-border bg-background p-5 md:p-8"
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-overline text-accent uppercase">Week {week.week}</p>
          <h2 id={TITLE_ID} className="mt-1 text-h3 text-heading md:text-h2">
            {week.title}
          </h2>
        </div>
        <Badge className={cn(PILL, 'text-heading')}>
          {done} of {lessons.length} done
        </Badge>
      </div>
      <ol className="mt-4 flex flex-col gap-2">
        {lessons.map((lesson, index) => (
          <LessonRow
            key={lesson.title}
            lesson={lesson}
            number={index + 1}
            isNext={index === nextIndex}
            isOpen={contentOpen}
          />
        ))}
        {quiz && <QuizRow quiz={quiz} />}
      </ol>
    </section>
  );
}
