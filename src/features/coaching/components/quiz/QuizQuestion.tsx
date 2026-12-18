'use client';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import type { QuizAttempt } from '@/features/enrollment';
import { cn } from '@/lib/utils';

type QuizQuestionProps = {
  attempt: QuizAttempt;
  index: number;
  /** "From Week 3 · Meal timing & cravings" */
  source: string;
  onPick: (option: string) => void;
  onMove: (index: number) => void;
  onFinish: () => void;
  isFinishing: boolean;
  /** The last choice couldn't be saved. */
  hasSaveError: boolean;
  /** Finishing failed (not every question answered, or the connection). */
  finishError: string | undefined;
};

const SEGMENT = {
  done: 'bg-success-strong',
  now: 'bg-primary',
  later: 'bg-navy-100',
} as const;

/** One question of the quiz (MT·10): progress, the options, Previous and Next. */
export function QuizQuestion({
  attempt,
  index,
  source,
  onPick,
  onMove,
  onFinish,
  isFinishing,
  hasSaveError,
  finishError,
}: QuizQuestionProps) {
  const question = attempt.questions[index];
  if (!question) return null;
  const chosen = attempt.answers[question.key];
  const isLast = index === attempt.questions.length - 1;

  return (
    <div className="mx-auto w-full max-w-190 px-6 py-10 md:py-12">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-body font-semibold text-heading">
          Question {index + 1} of {attempt.questions.length}
        </p>
        <p className="text-caption text-muted">No time limit · answers save as you go</p>
      </div>
      <ol aria-hidden="true" className="mt-3 flex gap-2">
        {attempt.questions.map((item, position) => {
          let tone: keyof typeof SEGMENT = 'later';
          if (position === index) tone = 'now';
          else if (attempt.answers[item.key]) tone = 'done';
          return <li key={item.key} className={cn('h-1 flex-1 rounded-full', SEGMENT[tone])} />;
        })}
      </ol>

      <fieldset className="mt-6 rounded-lg border border-border bg-background p-6 md:p-8">
        <legend className="sr-only">{question.prompt}</legend>
        <p className="text-caption font-semibold text-accent">{source}</p>
        <h2 aria-hidden="true" className="mt-4 text-h3 text-heading">
          {question.prompt}
        </h2>
        <div className="mt-6 flex flex-col gap-4">
          {question.options.map((option) => {
            const isChosen = chosen === option.key;
            return (
              <label
                key={option.key}
                className={cn(
                  'flex press items-center gap-4 rounded-md border px-4 py-4',
                  'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus',
                  isChosen ? 'border-primary bg-orange-50' : 'border-border hover:bg-action-hover',
                )}
              >
                <input
                  type="radio"
                  name={question.key}
                  value={option.key}
                  checked={isChosen}
                  onChange={() => onPick(option.key)}
                  className="size-5 shrink-0 accent-primary"
                />
                <span
                  aria-hidden="true"
                  className={cn(
                    'flex size-7 shrink-0 items-center justify-center rounded-sm text-caption font-semibold uppercase',
                    isChosen ? 'bg-primary text-on-primary' : 'bg-surface text-muted',
                  )}
                >
                  {option.key}
                </span>
                <span className="text-body-lg text-heading">{option.text}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {hasSaveError && (
        <Alert tone="error" title="We couldn't save that answer" className="mt-4">
          Please check your connection and pick it again.
        </Alert>
      )}
      {finishError && (
        <Alert tone="error" title="We couldn't finish the quiz" className="mt-4">
          {finishError}
        </Alert>
      )}

      <div className="mt-6 flex justify-between gap-3">
        <Button
          variant="secondary"
          size="md"
          disabled={index === 0}
          onClick={() => onMove(index - 1)}
        >
          Previous
        </Button>
        {isLast ? (
          <Button
            variant="primary"
            size="md"
            isLoading={isFinishing}
            disabled={!chosen}
            onClick={onFinish}
          >
            Finish quiz
          </Button>
        ) : (
          <Button variant="primary" size="md" disabled={!chosen} onClick={() => onMove(index + 1)}>
            Next question
          </Button>
        )}
      </div>
    </div>
  );
}
