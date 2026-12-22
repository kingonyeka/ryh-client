'use client';

import { useState } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { getErrorCode } from '@/lib/api-client';
import { formatDay } from '@/lib/dates';

import { useSaveIntake } from '../hooks/useIntake';
import {
  changedAnswers,
  invalidAnswers,
  missingAnswers,
  rejectedAnswers,
  valueOf,
  type Drafts,
} from '../intake-answers';
import type { Intake } from '../schemas';
import { IntakeField } from './IntakeField';

const INTAKE_CLOSED = 'intake_closed';
const ANSWER_WORDS: Record<string, string> = { yes: 'Yes', no: 'No' };

function withoutKey(record: Record<string, string>, key: string) {
  return Object.fromEntries(Object.entries(record).filter(([name]) => name !== key));
}

type IntakeFormProps = {
  bookingId: string;
  intake: Intake;
  /** After "Send to Dr. Dieter" has saved (the drawer closes). */
  onSent?: () => void;
};

/** Answers save as they go; "Send to Dr. Dieter" also checks the required ones. */
export function IntakeForm({ bookingId, intake, onSent }: IntakeFormProps) {
  const { questions, submittedAt } = intake;
  const [drafts, setDrafts] = useState<Drafts>({});
  /** Found here, before anything is sent: not a number, or required and empty. */
  const [problems, setProblems] = useState<Record<string, string>>({});
  const save = useSaveIntake(bookingId);
  const errors: Record<string, string> = {
    ...rejectedAnswers(save.error, save.variables),
    ...problems,
  };

  function handleSettle(id: string, value: string) {
    const current = { ...drafts, [id]: value };
    setProblems(invalidAnswers(questions, current));
    const answers = changedAnswers(questions, current);
    if (answers.length > 0) save.mutate({ answers });
  }

  function handleSend() {
    const found = { ...missingAnswers(questions, drafts), ...invalidAnswers(questions, drafts) };
    setProblems(found);
    if (Object.keys(found).length > 0) return;
    save.mutate(
      { answers: changedAnswers(questions, drafts), submit: true },
      { onSuccess: onSent },
    );
  }

  return (
    <form
      noValidate
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        handleSend();
      }}
    >
      {questions.map((question) => (
        <IntakeField
          key={question.id}
          question={question}
          value={valueOf(question, drafts)}
          error={errors[question.id]}
          onChange={(value) => {
            setDrafts((current) => ({ ...current, [question.id]: value }));
            setProblems((current) => withoutKey(current, question.id));
          }}
          onSettle={(value) => handleSettle(question.id, value)}
        />
      ))}
      {save.isError && Object.keys(errors).length === 0 && (
        <Alert tone="error" title="Your answers weren't saved">
          {getErrorCode(save.error) === INTAKE_CLOSED
            ? 'The call has started, so the answers can no longer be changed.'
            : 'Please check your connection and try again.'}
        </Alert>
      )}
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        {!submittedAt && (
          <Button
            type="submit"
            size="md"
            isLoading={save.isPending && save.variables.submit === true}
          >
            Send to Dr. Dieter
          </Button>
        )}
        <p role="status" className="text-caption text-muted">
          {save.isPending
            ? 'Saving…'
            : save.isError
              ? 'Not saved yet.'
              : submittedAt
                ? `Sent ${formatDay(submittedAt)}. You can change your answers until the call starts.`
                : 'Saved automatically.'}
        </p>
      </div>
    </form>
  );
}

/** Once the call has started: what they told him. */
export function IntakeSummary({ questions }: Pick<Intake, 'questions'>) {
  return (
    <dl className="flex flex-col gap-4">
      {questions.map(({ id, prompt, answer }) => (
        <div key={id}>
          <dt className="text-body font-bold text-heading">{prompt}</dt>
          <dd className="mt-1 text-body text-muted">
            {answer ? (ANSWER_WORDS[answer] ?? answer) : 'Not answered'}
          </dd>
        </div>
      ))}
    </dl>
  );
}
