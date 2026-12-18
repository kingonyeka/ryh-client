import type { ReactNode } from 'react';

import { CheckCircleIcon, XCircleIcon } from '@/components/ui/icons';
import { ScoreRing } from '@/components/ui/ScoreRing';
import type { QuizResult } from '@/features/enrollment';
import { cn } from '@/lib/utils';

import { Pill } from '../shared/parts';

type QuizResultsProps = {
  result: QuizResult;
  firstName: string;
  coach: string;
  /** "Retake quiz" and "Back to Week 3". */
  actions: ReactNode;
};

/** The score and every answer reviewed (MT·11; not passed isn't drawn). */
export function QuizResults({ result, firstName, coach, actions }: QuizResultsProps) {
  const average =
    result.quizAveragePercent === null
      ? ''
      : ` Your quiz average is now ${result.quizAveragePercent}%.`;

  return (
    <div className="mx-auto w-full max-w-190 px-6 py-10 md:py-12">
      <section
        aria-labelledby="quiz-result-title"
        className="flex flex-col gap-6 rounded-lg border border-border bg-background p-6 sm:flex-row sm:items-center md:p-8"
      >
        <ScoreRing
          value={result.correct}
          max={result.total}
          thickness={8}
          className={cn(
            'size-28 rounded-full',
            result.passed ? 'bg-success-subtle' : 'bg-warning-subtle',
          )}
          arcClassName={result.passed ? 'text-success-strong' : 'text-warning-strong'}
          trackClassName="text-transparent"
        >
          <span className="text-h2 text-heading">
            {result.correct}/{result.total}
          </span>
        </ScoreRing>
        <div>
          <Pill tone={result.passed ? 'success' : 'warning'}>
            {result.passed ? 'Passed' : 'Not passed yet'} · {result.scorePercent}%
          </Pill>
          <h1 id="quiz-result-title" className="mt-3 text-h1-mobile text-heading md:text-h1">
            {result.passed ? `Nice work, ${firstName}` : `Almost there, ${firstName}`}
          </h1>
          <p className="mt-3 text-body text-muted">
            You got {result.correct} of {result.total} right.{average} {coach} sees your results
            before the next class.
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
        <ol className="divide-y divide-border">
          {result.review.map((item, index) => (
            <li key={item.key} className="flex gap-3 py-4">
              {item.correct ? (
                <CheckCircleIcon className="mt-0.5 size-5 text-success-strong" />
              ) : (
                <XCircleIcon className="mt-0.5 size-5 text-error-strong" />
              )}
              <div className="min-w-0 flex-1">
                <h3 className="text-body font-semibold text-heading">
                  {index + 1}. {item.prompt}
                </h3>
                <p
                  className={cn(
                    'mt-1 text-caption',
                    item.correct ? 'text-success-strong' : 'text-error-strong',
                  )}
                >
                  <span className="sr-only">{item.correct ? 'Right. ' : 'Wrong. '}</span>
                  Your answer: {item.yourAnswer?.text ?? '–'}
                </p>
                {!item.correct && (
                  <div className="mt-3 rounded-md bg-info-subtle px-4 py-3">
                    <p className="text-caption font-semibold text-info-strong">
                      Correct answer: {item.correctAnswer?.text}
                    </p>
                    <p className="mt-1 text-caption text-foreground">{item.explanation}</p>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
      </section>
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">{actions}</div>
    </div>
  );
}
