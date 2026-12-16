'use client';

import { useState } from 'react';

import { Button } from '@/components/ui/Button';
import { CheckCircleIcon, ClockIcon, SendIcon } from '@/components/ui/icons';
import { TextareaField } from '@/components/ui/TextareaField';
import { cn } from '@/lib/utils';

import { useAskQuestion } from '../hooks/useVisitRoom';
import type { VisitQuestion } from '../schemas';

// The API takes 2 to 500 characters.
const MIN_LENGTH = 2;
const MAX_LENGTH = 500;

type AskQuestionProps = {
  bookingId: string;
  placeholder: string;
  /** Beside the button. */
  note?: string;
  /** One tap fills in the question, ready to send or change. */
  quickQuestions?: readonly string[];
};

/** P2·24 and P2·28: a question for Dr. Dieter, who sees it at once. */
export function AskQuestion({ bookingId, placeholder, note, quickQuestions }: AskQuestionProps) {
  const [prompt, setPrompt] = useState('');
  // One per question: a retry sends the same one, an edit makes a new question.
  const [clientId, setClientId] = useState(() => crypto.randomUUID());
  const ask = useAskQuestion(bookingId);
  const text = prompt.trim();

  function change(next: string) {
    setPrompt(next);
    setClientId(crypto.randomUUID());
    if (ask.isError) ask.reset();
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        ask.mutate({ clientId, prompt: text }, { onSuccess: () => change('') });
      }}
    >
      {quickQuestions && (
        <fieldset className="mb-4">
          <legend className="text-caption font-bold text-muted">Quick questions</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {quickQuestions.map((question) => (
              <button
                key={question}
                type="button"
                onClick={() => change(question)}
                className="press rounded-md border border-border bg-background px-3 py-2 text-left text-body-sm font-semibold text-heading hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
              >
                {question}
              </button>
            ))}
          </div>
        </fieldset>
      )}
      <TextareaField
        label="Your question"
        labelClassName="sr-only"
        placeholder={placeholder}
        maxLength={MAX_LENGTH}
        value={prompt}
        error={ask.isError ? "We couldn't send it. Please try again." : undefined}
        onChange={(event) => change(event.target.value)}
      />
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        {note && <p className="min-w-0 flex-1 text-caption text-muted">{note}</p>}
        <Button
          type="submit"
          size="sm"
          className={cn(!note && 'w-full')}
          disabled={text.length < MIN_LENGTH}
          isLoading={ask.isPending}
          loadingLabel="Sending your question…"
        >
          <SendIcon className="size-4" />
          Send question
        </Button>
      </div>
    </form>
  );
}

/** What they asked, and whether Dr. Dieter has answered it out loud. */
export function AskedQuestions({ questions }: { questions: readonly VisitQuestion[] }) {
  return (
    <ul className="flex flex-col gap-2">
      {questions.map(({ id, prompt, answeredAt }) => (
        <li
          key={id}
          className={cn('rounded-md p-4', answeredAt ? 'bg-success-subtle' : 'bg-accent-subtle')}
        >
          <p className="text-body font-bold break-words text-heading">{prompt}</p>
          <p
            className={cn(
              'mt-2 inline-flex items-center gap-1.5 rounded-md bg-background px-2 py-1 text-caption font-semibold',
              answeredAt ? 'text-success-strong' : 'text-accent',
            )}
          >
            {answeredAt ? <CheckCircleIcon className="size-4" /> : <ClockIcon className="size-4" />}
            {answeredAt ? 'Answered' : 'Sent to Dr. Dieter'}
          </p>
        </li>
      ))}
    </ul>
  );
}
