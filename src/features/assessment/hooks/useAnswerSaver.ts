'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';

import { saveAnswer } from '../api';
import { assessmentQueryKey } from '../query-keys';
import type { Assessment, SavedAnswer } from '../schemas';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

function withSavedAnswer(assessment: Assessment, saved: SavedAnswer): Assessment {
  const answer = { questionKey: saved.questionKey, value: saved.value, skipped: saved.skipped };
  const others = assessment.answers.filter((a) => a.questionKey !== saved.questionKey);
  return { ...assessment, progress: saved.progress, answers: [...others, answer] };
}

type AnswerSaverOptions = {
  assessmentId: string;
  questionKey: string;
  /** The answer already on the server, so an unchanged answer isn't sent again. */
  savedValue: unknown;
};

/**
 * Saves the answer as it changes (user: save on change). Saves for one question run one at a
 * time, in order, so the last choice always wins. `flush` sends anything not yet saved and
 * waits for it, for Continue.
 */
export function useAnswerSaver({ assessmentId, questionKey, savedValue }: AnswerSaverOptions) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: (value: unknown) => saveAnswer(assessmentId, questionKey, value),
    scope: { id: `assessment-answer-${questionKey}` },
    onSuccess: (saved) =>
      queryClient.setQueryData<Assessment>(assessmentQueryKey(assessmentId), (assessment) =>
        assessment ? withSavedAnswer(assessment, saved) : assessment,
      ),
  });
  const { mutateAsync } = mutation;

  const lastSent = useRef(JSON.stringify(savedValue));
  const latest = useRef<Promise<unknown> | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const queued = useRef<{ value: unknown } | null>(null);

  function send(value: unknown) {
    lastSent.current = JSON.stringify(value);
    const request = mutateAsync(value);
    latest.current = request;
    return request;
  }

  function cancelTimer() {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    queued.current = null;
  }

  /** Saves `value` after `delayMs` (0 = now); a newer call replaces one still waiting. */
  function save(value: unknown, delayMs = 0) {
    cancelTimer();
    if (delayMs === 0) {
      send(value).catch(() => undefined);
      return;
    }
    queued.current = { value };
    timer.current = setTimeout(() => {
      timer.current = null;
      queued.current = null;
      send(value).catch(() => undefined);
    }, delayMs);
  }

  /** Sends `value` unless it's already saved (or on its way), then waits for the save. */
  async function flush(value: unknown) {
    cancelTimer();
    if (JSON.stringify(value) !== lastSent.current || mutation.isError) {
      await send(value);
    } else if (latest.current) {
      await latest.current;
    }
  }

  // Leaving within the debounce (Back, a link) still saves the last change.
  useEffect(
    () => () => {
      const pending = queued.current;
      if (timer.current) clearTimeout(timer.current);
      if (pending) mutateAsync(pending.value).catch(() => undefined);
    },
    [mutateAsync],
  );

  const status: SaveStatus = mutation.isPending
    ? 'saving'
    : mutation.isError
      ? 'error'
      : mutation.isSuccess || savedValue !== undefined
        ? 'saved'
        : 'idle';

  return { save, flush, status, error: mutation.error, isSaving: mutation.isPending };
}
