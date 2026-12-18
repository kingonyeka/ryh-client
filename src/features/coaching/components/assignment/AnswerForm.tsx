'use client';

import { useEffect, useRef, useState } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { TextareaField } from '@/components/ui/TextareaField';
import type { AssignmentDetail } from '@/features/enrollment';
import { useNow } from '@/hooks/useNow';
import { ApiError, getErrorCode } from '@/lib/api-client';
import { formatClock } from '@/lib/dates';

import type { useAssignmentChanges } from '../../hooks/useAssignment';
import { AttachLog } from './AttachLog';

/** Saved this long after they stop typing. */
export const AUTOSAVE_MS = 1500;
const MINUTE_MS = 60_000;
const HOUR_MINUTES = 60;
const ANSWERS_MISSING = 'answers_missing';
const ANSWER_FIELD = 'answers.';

/** "Draft saved 2 min ago" */
function savedLine(iso: string, now: Date | undefined) {
  if (!now) return '';
  const minutes = Math.floor((now.getTime() - Date.parse(iso)) / MINUTE_MS);
  if (minutes < 1) return 'Draft saved just now';
  if (minutes < HOUR_MINUTES) return `Draft saved ${minutes} min ago`;
  return `Draft saved at ${formatClock(iso)}`;
}

/** The questions left empty, from a `400 answers_missing`. */
function missingKeys(error: unknown) {
  if (!(error instanceof ApiError) || getErrorCode(error) !== ANSWERS_MISSING) return new Set();
  return new Set((error.problem.errors ?? []).map(({ field }) => field.replace(ANSWER_FIELD, '')));
}

type AnswerFormProps = {
  detail: AssignmentDetail;
  changes: ReturnType<typeof useAssignmentChanges>;
};

/** "Your answer" (MT·08): saved as they type, "Save draft", files, then "Submit assignment". */
export function AnswerForm({ detail, changes }: AnswerFormProps) {
  const { save, submit, upload, remove } = changes;
  const now = useNow();
  const [answers, setAnswers] = useState(() => detail.submission?.answers ?? {});
  const changed = useRef(new Set<string>());
  const [edits, setEdits] = useState(0);
  const missing = missingKeys(submit.error);

  async function flush() {
    const keys = [...changed.current];
    changed.current.clear();
    if (keys.length === 0) return;
    await save.mutateAsync(Object.fromEntries(keys.map((key) => [key, answers[key] ?? ''])));
  }

  // The timer saves with the latest answers; only a new edit restarts the wait.
  const latestFlush = useRef(flush);
  useEffect(() => {
    latestFlush.current = flush;
  });
  useEffect(() => {
    if (edits === 0) return undefined;
    const timer = setTimeout(() => void latestFlush.current().catch(() => undefined), AUTOSAVE_MS);
    return () => clearTimeout(timer);
  }, [edits]);

  function handleChange(key: string, value: string) {
    setAnswers((current) => ({ ...current, [key]: value }));
    changed.current.add(key);
    setEdits((count) => count + 1);
  }

  async function handleSubmit() {
    try {
      await flush();
      submit.mutate();
    } catch {
      // The save error shows below.
    }
  }

  let status = '';
  if (save.isPending) status = 'Saving…';
  else if (detail.submission) status = savedLine(detail.submission.updatedAt, now);

  return (
    <section
      aria-labelledby="your-answer-title"
      className="rounded-lg border border-border bg-background p-5 md:p-6"
    >
      <h2 id="your-answer-title" className="text-h3 text-heading">
        Your answer
      </h2>
      <div className="mt-4 flex flex-col gap-5">
        {detail.questions.map((question, index) => (
          <TextareaField
            key={question.key}
            label={`${index + 1}. ${question.prompt}`}
            placeholder="Type your answer…"
            value={answers[question.key] ?? ''}
            onChange={(event) => handleChange(question.key, event.target.value)}
            error={
              missing.has(question.key) ? 'Answer this question before you submit.' : undefined
            }
            rows={3}
            labelClassName="text-body font-semibold text-heading"
          />
        ))}
      </div>
      <AttachLog files={detail.submission?.files ?? []} upload={upload} remove={remove} />
      {save.isError && (
        <Alert tone="error" title="We couldn't save your draft" className="mt-4">
          Please check your connection. Your answers are still here.
        </Alert>
      )}
      {submit.isError && missing.size === 0 && (
        <Alert tone="error" title="We couldn't submit your assignment" className="mt-4">
          Please try again.
        </Alert>
      )}
      <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <p aria-live="polite" className="text-caption text-muted">
          {status}
        </p>
        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          <Button
            variant="secondary"
            size="md"
            isLoading={save.isPending}
            onClick={() => {
              detail.questions.forEach(({ key }) => changed.current.add(key));
              void flush().catch(() => undefined);
            }}
          >
            Save draft
          </Button>
          <Button
            variant="primary"
            size="md"
            isLoading={submit.isPending}
            onClick={() => void handleSubmit()}
          >
            Submit assignment
          </Button>
        </div>
      </div>
    </section>
  );
}
