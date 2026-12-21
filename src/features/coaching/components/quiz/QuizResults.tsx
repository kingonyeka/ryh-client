import type { ReactNode } from 'react';

import { CheckCircleIcon, ClockIcon, DocumentIcon, XCircleIcon } from '@/components/ui/icons';
import { ScoreRing } from '@/components/ui/ScoreRing';
import type { QuizResult } from '@/features/enrollment';
import { formatDay } from '@/lib/dates';
import { cn } from '@/lib/utils';

import { Pill } from '../shared/parts';

type QuizResultsProps = {
  result: QuizResult;
  firstName: string;
  coach: string;
  /** "Retake quiz" and "Back to Week 3". */
  actions: ReactNode;
  /** Shown above the actions, e.g. "You've used every attempt". */
  notice?: ReactNode;
};

type ReviewItem = QuizResult['review'][number];

/**
 * One answer: right or wrong with the right answer and why; or, before the answers are shown or for
 * a short answer, what they gave with no mark.
 */
function ReviewRow({ item, index }: { item: ReviewItem; index: number }) {
  const isMarked = item.correct !== null;
  const given = item.yourText ?? item.yourAnswer?.text ?? '–';
  let Icon = item.correct ? CheckCircleIcon : XCircleIcon;
  if (!isMarked) Icon = item.yourText === undefined ? ClockIcon : DocumentIcon;

  return (
    <li className="flex gap-3 py-4">
      <Icon
        className={cn(
          'mt-0.5 size-5 shrink-0',
          !isMarked ? 'text-muted' : item.correct ? 'text-success-strong' : 'text-error-strong',
        )}
      />
      <div className="min-w-0 flex-1">
        <h3 className="text-body font-semibold text-heading">
          {index + 1}. {item.prompt}
        </h3>
        <p
          className={cn(
            'mt-1 text-caption break-words',
            !isMarked
              ? 'text-foreground'
              : item.correct
                ? 'text-success-strong'
                : 'text-error-strong',
          )}
        >
          {isMarked && <span className="sr-only">{item.correct ? 'Right. ' : 'Wrong. '}</span>}
          Your answer: {given}
        </p>
        {isMarked && !item.correct && (
          <div className="mt-3 rounded-md bg-info-subtle px-4 py-3">
            <p className="text-caption font-semibold text-info-strong">
              Correct answer: {item.correctAnswer?.text}
            </p>
            {item.explanation && (
              <p className="mt-1 text-caption text-foreground">{item.explanation}</p>
            )}
          </div>
        )}
        {!isMarked && item.explanation && (
          <p className="mt-3 rounded-md bg-info-subtle px-4 py-3 text-caption text-foreground">
            {item.explanation}
          </p>
        )}
      </div>
    </li>
  );
}

/** The score and every answer reviewed (MT·11; not passed isn't drawn). */
export function QuizResults({ result, firstName, coach, actions, notice }: QuizResultsProps) {
  const average =
    result.quizAveragePercent === null
      ? ''
      : ` Your quiz average is now ${result.quizAveragePercent}%.`;
  // A quiz of only short answers has nothing to mark: it passes when sent.
  const hasMarks = result.total > 0;
  const summary = hasMarks
    ? `You got ${result.correct} of ${result.total} right.${average}`
    : 'Your answers are in.';

  return (
    <div className="mx-auto w-full max-w-190 px-6 py-10 md:py-12">
      <section
        aria-labelledby="quiz-result-title"
        className="flex flex-col gap-6 rounded-lg border border-border bg-background p-6 sm:flex-row sm:items-center md:p-8"
      >
        <ScoreRing
          value={hasMarks ? result.correct : 1}
          max={hasMarks ? result.total : 1}
          thickness={8}
          className={cn(
            'size-28 rounded-full',
            result.passed ? 'bg-success-subtle' : 'bg-warning-subtle',
          )}
          arcClassName={result.passed ? 'text-success-strong' : 'text-warning-strong'}
          trackClassName="text-transparent"
        >
          {hasMarks ? (
            <span className="text-h2 text-heading">
              {result.correct}/{result.total}
            </span>
          ) : (
            <CheckCircleIcon className="size-10 text-success-strong" />
          )}
        </ScoreRing>
        <div>
          <Pill tone={result.passed ? 'success' : 'warning'}>
            {result.passed ? 'Passed' : 'Not passed yet'}
            {hasMarks && ` · ${result.scorePercent}%`}
          </Pill>
          <h1 id="quiz-result-title" className="mt-3 text-h1-mobile text-heading md:text-h1">
            {result.passed ? `Nice work, ${firstName}` : `Almost there, ${firstName}`}
          </h1>
          <p className="mt-3 text-body text-muted">
            {summary} {coach} sees your results before the next class.
            {!result.passed && ' Retake it any time: your best score counts.'}
          </p>
        </div>
      </section>

      <section
        aria-labelledby="review-title"
        className="mt-6 rounded-lg border border-border bg-background p-6"
      >
        <h2 id="review-title" className="border-b border-border pb-3 text-h3 text-heading">
          Review your answers
        </h2>
        {result.answersShownAt && (
          <p className="mt-4 flex items-center gap-2 rounded-md bg-info-subtle px-4 py-3 text-caption text-info-strong">
            <ClockIcon className="size-4 shrink-0" />
            The right answers show here on {formatDay(result.answersShownAt)}, after the quiz
            closes.
          </p>
        )}
        <ol className="divide-y divide-border">
          {result.review.map((item, index) => (
            <ReviewRow key={item.key} item={item} index={index} />
          ))}
        </ol>
      </section>
      {notice && <div className="mt-6">{notice}</div>}
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">{actions}</div>
    </div>
  );
}
