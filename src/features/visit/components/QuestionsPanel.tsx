'use client';

import { useId, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { CloseIcon } from '@/components/ui/icons';
import { TextareaField } from '@/components/ui/TextareaField';

import { useAnswerQuestion } from '../hooks/useVisitRoom';
import type { VisitQuestion } from '../schemas';
import { AskedQuestions, AskQuestion } from './AskQuestion';

const SCALE = ['1', '2', '3', '4', '5'];
const ANSWER_MAX_LENGTH = 1000;

const QUICK_QUESTIONS = [
  'Can I keep taking my medication?',
  'Is eating late a problem?',
  'How fast is safe for me?',
  'Is the 12-week program right for me?',
];

type DoctorQuestionProps = { bookingId: string; question: VisitQuestion };

/** Dr. Dieter's question: a text answer, or 1 to 5. */
function DoctorQuestion({ bookingId, question }: DoctorQuestionProps) {
  const { id, prompt, kind, answer } = question;
  const titleId = useId();
  const [text, setText] = useState('');
  const save = useAnswerQuestion(bookingId);
  const error = save.isError ? "We couldn't send it. Please try again." : undefined;

  return (
    <li aria-labelledby={titleId} className="rounded-md border border-primary p-4">
      <p className="text-caption font-bold text-accent">Dr. Dieter asks</p>
      <p id={titleId} className="mt-1 text-body font-bold break-words text-heading">
        {prompt}
      </p>
      {answer !== null ? (
        <p className="mt-2 text-body-sm text-muted">
          You answered: <strong className="font-bold text-heading">{answer}</strong>
        </p>
      ) : kind === 'scale' ? (
        <div role="group" aria-labelledby={titleId} className="mt-3">
          <div className="flex gap-2">
            {SCALE.map((value) => (
              <Button
                key={value}
                variant="secondary"
                size="sm"
                className="flex-1 px-0"
                disabled={save.isPending}
                onClick={() => save.mutate({ id, answer: value })}
              >
                {value}
              </Button>
            ))}
          </div>
          {error && (
            <p role="alert" className="mt-2 text-caption text-error-field">
              {error}
            </p>
          )}
        </div>
      ) : (
        <form
          noValidate
          className="mt-3"
          onSubmit={(event) => {
            event.preventDefault();
            save.mutate({ id, answer: text.trim() });
          }}
        >
          <TextareaField
            label="Your answer"
            labelClassName="sr-only"
            placeholder="Type your answer…"
            maxLength={ANSWER_MAX_LENGTH}
            value={text}
            error={error}
            onChange={(event) => setText(event.target.value)}
          />
          <Button
            type="submit"
            size="sm"
            className="mt-3 w-full"
            disabled={text.trim() === ''}
            isLoading={save.isPending}
            loadingLabel="Sending your answer…"
          >
            Send answer
          </Button>
        </form>
      )}
    </li>
  );
}

type QuestionsPanelProps = {
  bookingId: string;
  questions: readonly VisitQuestion[];
  onClose: () => void;
};

/** P2·28, P2·29: questions both ways, beside the call (over it on small screens). */
export function QuestionsPanel({ bookingId, questions, onClose }: QuestionsPanelProps) {
  const fromDoctor = questions.filter(({ askedBy }) => askedBy === 'clinician');
  const asked = questions.filter(({ askedBy }) => askedBy === 'patient');

  return (
    <aside
      aria-label="Questions"
      className="absolute inset-x-0 top-16 bottom-0 z-20 flex flex-col overflow-y-auto rounded-t-3xl bg-background text-foreground lg:static lg:w-86 lg:shrink-0 lg:rounded-lg"
    >
      <div className="flex items-start justify-between gap-4 border-b border-border p-5">
        <div>
          <h2 className="text-h3 text-heading">Ask a question</h2>
          <p className="mt-1 text-body-sm text-muted">Dr. Dieter answers at a natural pause</p>
        </div>
        <button
          type="button"
          aria-label="Close questions"
          onClick={onClose}
          className="flex size-9 shrink-0 press items-center justify-center rounded-md border border-border-field text-heading hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <CloseIcon className="size-4" />
        </button>
      </div>
      <div className="flex flex-col gap-6 p-5">
        {fromDoctor.length > 0 && (
          <ul className="flex flex-col gap-3">
            {fromDoctor.map((question) => (
              <DoctorQuestion key={question.id} bookingId={bookingId} question={question} />
            ))}
          </ul>
        )}
        <AskQuestion
          bookingId={bookingId}
          placeholder="Or type your own question…"
          quickQuestions={QUICK_QUESTIONS}
        />
        {asked.length > 0 && (
          <section aria-labelledby="your-questions">
            <h3
              id="your-questions"
              className="mb-3 flex items-center justify-between text-caption font-bold text-muted"
            >
              Your questions
              <span className="rounded-md bg-slate-100 px-2 py-1 text-heading">{asked.length}</span>
            </h3>
            <AskedQuestions questions={asked} />
          </section>
        )}
      </div>
    </aside>
  );
}
