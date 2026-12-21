'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import {
  answerQuiz,
  getQuizAttempt,
  startQuiz,
  submitQuiz,
  type QuizAnswer,
  type QuizAttempt,
} from '@/features/enrollment';

const enrolmentKey = (id: string) => ['coaching', 'enrolment', id] as const;

/**
 * A week's quiz: the attempt they left open (or a new one), or with `reviewId` a finished attempt
 * to review. Starting is safe to repeat: the API carries on an open attempt.
 */
export function useQuiz(enrolmentId: string | undefined, week: number, reviewId?: string) {
  const queryClient = useQueryClient();
  const [startKey] = useState(() => crypto.randomUUID());
  const id = enrolmentId ?? '';
  const key = [...enrolmentKey(id), 'quiz', week, reviewId ?? 'current'] as const;

  const attempt = useQuery({
    queryKey: key,
    queryFn: () => (reviewId ? getQuizAttempt(reviewId) : startQuiz(id, week, startKey)),
    enabled: Boolean(enrolmentId),
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });

  const replace = (next: QuizAttempt) => queryClient.setQueryData(key, next);

  const answer = useMutation({
    mutationFn: ({ question, answer: given }: { question: string; answer: QuizAnswer }) =>
      answerQuiz(attempt.data?.attemptId ?? '', question, given),
    // The choice shows at once; it goes back if it couldn't be saved.
    onMutate: ({ question, answer: given }) => {
      const before = queryClient.getQueryData<QuizAttempt>(key);
      const value = 'option' in given ? given.option : given.text;
      if (before) replace({ ...before, answers: { ...before.answers, [question]: value } });
      return { before };
    },
    onError: (_error, _choice, context) => {
      if (context?.before) replace(context.before);
    },
    onSuccess: ({ answers }) => {
      const current = queryClient.getQueryData<QuizAttempt>(key);
      if (current) replace({ ...current, answers });
    },
  });

  const submit = useMutation({
    mutationFn: () => submitQuiz(attempt.data?.attemptId ?? ''),
    onSuccess: (result) => {
      replace(result);
      // The Quizzes tab, the Overview and Home's to-do list.
      return queryClient.invalidateQueries({
        queryKey: enrolmentKey(id),
        predicate: (query) => query.queryKey[3] !== 'quiz',
      });
    },
  });

  const retake = useMutation({
    mutationFn: () => startQuiz(id, week, crypto.randomUUID()),
    onSuccess: replace,
  });

  return { attempt, answer, submit, retake };
}
