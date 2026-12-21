'use client';

import { useState } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ClockIcon } from '@/components/ui/icons';
import type { QuizAnswer, QuizAttempt } from '@/features/enrollment';
import { formatShortCountdown } from '@/hooks/useCountdown';
import { cn } from '@/lib/utils';

import { QuizOptions, ShortAnswer } from './QuizChoices';

const SHORT_ANSWER = 'short_answer';

type QuizQuestionProps = {
  attempt: QuizAttempt;
  index: number;
  /** "From Week 3 · Meal timing & cravings" */
  source: string;
  /** Saves one answer; resolves once it's saved (or failed: the error shows below). */
  onAnswer: (answer: QuizAnswer) => Promise<unknown>;
  onMove: (index: number) => void;
  onFinish: () => void;
  isFinishing: boolean;
  /** Seconds left on the time limit; null when the quiz has none. */
  secondsLeft: number | null;
  /** The time limit has run out: nothing more can be answered, only finished. */
  isTimeUp: boolean;
  /** The last answer couldn't be saved. */
  hasSaveError: boolean;
  /** Finishing failed (not every question answered, or the connection). */
  finishError: string | undefined;
};

const SEGMENT = {
  done: 'bg-success-strong',
  now: 'bg-primary',
  later: 'bg-navy-100',
} as const;

/** One question of the quiz (MT·10): progress, the options or a typed answer, Previous and Next. */
export function QuizQuestion({
  attempt,
  index,
  source,
  onAnswer,
  onMove,
  onFinish,
  isFinishing,
  secondsLeft,
  isTimeUp,
  hasSaveError,
  finishError,
}: QuizQuestionProps) {
  // What's typed in a short answer and not yet saved, so moving on saves it first.
  const [draft, setDraft] = useState<{ key: string; text: string }>();
  const question = attempt.questions[index];
  if (!question) return null;
  const saved = attempt.answers[question.key];
  const isShort = question.type === SHORT_ANSWER;
  const typed = draft?.key === question.key ? draft.text.trim() : undefined;
  const isAnswered = Boolean(typed ?? saved);
  const isLast = index === attempt.questions.length - 1;

  /** A typed answer that hasn't been saved yet goes first, so finishing counts it. */
  async function saveTyped() {
    if (isShort && typed && typed !== saved) await onAnswer({ text: typed }).catch(() => undefined);
  }

  return (
    <div className="mx-auto w-full max-w-190 px-6 py-10 md:py-12">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-body font-semibold text-heading">
          Question {index + 1} of {attempt.questions.length}
        </p>
        {secondsLeft === null ? (
          <p className="text-caption text-muted">No time limit · answers save as you go</p>
        ) : (
          <p
            className={cn(
              'flex items-center gap-1.5 text-caption font-semibold',
              isTimeUp ? 'text-error-strong' : 'text-heading',
            )}
          >
            <ClockIcon className="size-4" />
            {isTimeUp ? "Time's up" : `${formatShortCountdown(secondsLeft)} left`}
            <span className="font-normal text-muted">· answers save as you go</span>
          </p>
        )}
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
        {isShort ? (
          <ShortAnswer
            key={question.key}
            question={question}
            saved={saved}
            isDisabled={isTimeUp}
            onDraft={(text) => setDraft({ key: question.key, text })}
            onSave={(text) => void onAnswer({ text }).catch(() => undefined)}
          />
        ) : (
          <QuizOptions
            question={question}
            chosen={saved}
            isDisabled={isTimeUp}
            onPick={(option) => void onAnswer({ option }).catch(() => undefined)}
          />
        )}
      </fieldset>

      {isTimeUp && (
        <Alert tone="warning" title="Time's up" className="mt-4">
          Finish the quiz to see your result. What you answered counts; the rest counts as wrong.
        </Alert>
      )}
      {hasSaveError && !isTimeUp && (
        <Alert tone="error" title="We couldn't save that answer" className="mt-4">
          Please check your connection and answer it again.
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
          onClick={() => {
            void saveTyped();
            onMove(index - 1);
          }}
        >
          Previous
        </Button>
        {isLast || isTimeUp ? (
          <Button
            variant="primary"
            size="md"
            isLoading={isFinishing}
            disabled={!isAnswered && !isTimeUp}
            onClick={() => void saveTyped().then(onFinish)}
          >
            Finish quiz
          </Button>
        ) : (
          <Button
            variant="primary"
            size="md"
            disabled={!isAnswered}
            onClick={() => {
              void saveTyped();
              onMove(index + 1);
            }}
          >
            Next question
          </Button>
        )}
      </div>
    </div>
  );
}
