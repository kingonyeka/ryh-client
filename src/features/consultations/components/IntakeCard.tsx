'use client';

import { useId, useState } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { getErrorCode } from '@/lib/api-client';
import { formatDay } from '@/lib/dates';

import { useIntake, useSaveIntake } from '../hooks/useIntake';
import {
  changedAnswers,
  countAnswered,
  invalidAnswers,
  missingAnswers,
  rejectedAnswers,
  valueOf,
  type Drafts,
} from '../intake-answers';
import type { Intake } from '../schemas';
import { IntakeField } from './IntakeField';

const CARD_CLASSES = 'rounded-lg border border-border bg-background p-5 md:p-6';
const INTAKE_CLOSED = 'intake_closed';
const ANSWER_WORDS: Record<string, string> = { yes: 'Yes', no: 'No' };

function withoutKey(record: Record<string, string>, key: string) {
  return Object.fromEntries(Object.entries(record).filter(([name]) => name !== key));
}

/** Answers save as they go; "Send to Dr. Dieter" also checks the required ones. */
function IntakeForm({ bookingId, intake }: { bookingId: string; intake: Intake }) {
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
    save.mutate({ answers: changedAnswers(questions, drafts), submit: true });
  }

  return (
    <form
      noValidate
      className="mt-5 flex flex-col gap-6 border-t border-border pt-5"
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
function IntakeSummary({ questions }: Pick<Intake, 'questions'>) {
  return (
    <dl className="mt-5 flex flex-col gap-4 border-t border-border pt-5">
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

/** C·A4 "Before your visit": Dr. Dieter's questions. Left out when he asks none. */
export function IntakeCard({ bookingId }: { bookingId: string }) {
  const titleId = useId();
  const intake = useIntake(bookingId);

  if (intake.isPending) {
    return (
      <SkeletonGroup label="Loading Dr. Dieter's questions" className={CARD_CLASSES}>
        <Skeleton className="h-6 w-40" />
        <Skeleton className="mt-3 h-4 w-72 max-w-full rounded-sm" />
        <Skeleton className="mt-8 h-26" />
        <Skeleton className="mt-6 h-12" />
      </SkeletonGroup>
    );
  }
  if (intake.isLoadingError) {
    return (
      <Alert tone="error" title="We couldn't load Dr. Dieter's questions">
        Please check your connection and try again.
        <Button
          variant="secondary"
          size="sm"
          className="mt-3 flex"
          onClick={() => void intake.refetch()}
        >
          Try again
        </Button>
      </Alert>
    );
  }

  const { questions, editable } = intake.data;
  if (questions.length === 0) return null;
  const answered = countAnswered(questions);

  return (
    <section aria-labelledby={titleId} className={CARD_CLASSES}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id={titleId} className="text-subheading font-semibold text-heading">
            Before your visit
          </h2>
          <p className="mt-1 text-caption text-muted">
            Dr. Dieter asked for these so the call can focus on you.
          </p>
        </div>
        <Badge
          tone={answered === questions.length ? 'success' : 'neutral'}
          className="shrink-0 py-1.5"
        >
          {answered} of {questions.length} done
        </Badge>
      </div>
      {editable ? (
        <IntakeForm bookingId={bookingId} intake={intake.data} />
      ) : (
        <IntakeSummary questions={questions} />
      )}
    </section>
  );
}
