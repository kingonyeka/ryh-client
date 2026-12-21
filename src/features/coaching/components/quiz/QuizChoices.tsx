'use client';

import { useState } from 'react';

import { TextareaField } from '@/components/ui/TextareaField';
import type { QuizAttempt } from '@/features/enrollment';
import { cn } from '@/lib/utils';

type Question = QuizAttempt['questions'][number];

/** A multiple-choice or true/false question: one radio per option. */
export function QuizOptions({
  question,
  chosen,
  isDisabled,
  onPick,
}: {
  question: Question;
  chosen: string | undefined;
  isDisabled: boolean;
  onPick: (option: string) => void;
}) {
  return (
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
              disabled={isDisabled}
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
  );
}

export const SHORT_ANSWER_MAX = 2000;

/**
 * A short-answer question: typed, saved when they leave the box or move on. It isn't marked;
 * Dr. Dieter reads it.
 */
export function ShortAnswer({
  question,
  saved,
  isDisabled,
  onDraft,
  onSave,
}: {
  question: Question;
  saved: string | undefined;
  isDisabled: boolean;
  /** What's typed now, so Next and Finish can save it first. */
  onDraft: (text: string) => void;
  onSave: (text: string) => void;
}) {
  const [draft, setDraft] = useState(saved ?? '');

  return (
    <TextareaField
      label="Your answer"
      hint="Not marked: Dr. Dieter reads it before the next class."
      name={question.key}
      rows={5}
      maxLength={SHORT_ANSWER_MAX}
      value={draft}
      disabled={isDisabled}
      className="mt-6"
      onChange={(event) => {
        setDraft(event.target.value);
        onDraft(event.target.value);
      }}
      onBlur={() => {
        const text = draft.trim();
        if (text && text !== saved) onSave(text);
      }}
    />
  );
}
