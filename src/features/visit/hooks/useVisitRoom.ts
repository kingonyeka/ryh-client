'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { BOOKINGS_QUERY_KEY } from '@/features/consultations';
import { retryTemporary } from '@/lib/retry';

import {
  answerVisitQuestion,
  askVisitQuestion,
  checkIn,
  getVisitQuestions,
  getVisitRoom,
  type NewQuestion,
} from '../api';
import type { VisitQuestion, VisitRoom } from '../schemas';

// The API has no push for the visit: it asks to be polled "every few seconds".
const POLL_MS = 3000;

const roomKey = (bookingId: string) => ['visit', bookingId] as const;
const questionsKey = (bookingId: string) => ['visit', bookingId, 'questions'] as const;

/** Over, one way or another: nothing more will change. */
export const isVisitOver = ({ state }: Pick<VisitRoom, 'state'>) =>
  state === 'completed' || state === 'no_show' || state === 'missed';

/** Where the visit stands, checked every few seconds (in a background tab too) until it's over. */
export function useVisitRoom(bookingId: string, isEnabled: boolean) {
  return useQuery({
    queryKey: roomKey(bookingId),
    queryFn: () => getVisitRoom(bookingId),
    enabled: isEnabled,
    retry: retryTemporary,
    refetchInterval: ({ state }) => (state.data && isVisitOver(state.data) ? false : POLL_MS),
    refetchIntervalInBackground: true,
  });
}

export function useCheckIn(bookingId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (transcriptConsent: boolean) => checkIn(bookingId, transcriptConsent),
    onSuccess: async (room) => {
      queryClient.setQueryData(roomKey(bookingId), room);
      await queryClient.invalidateQueries({ queryKey: BOOKINGS_QUERY_KEY });
    },
  });
}

/** Questions both ways. The API takes them in the waiting room and on the call only. */
export function useVisitQuestions(bookingId: string) {
  return useQuery({
    queryKey: questionsKey(bookingId),
    queryFn: () => getVisitQuestions(bookingId),
    refetchInterval: POLL_MS,
  });
}

function useSaveQuestion<Input>(
  bookingId: string,
  mutationFn: (input: Input) => Promise<VisitQuestion>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (saved) =>
      queryClient.setQueryData<VisitQuestion[]>(questionsKey(bookingId), (current = []) =>
        current.some(({ id }) => id === saved.id)
          ? current.map((question) => (question.id === saved.id ? saved : question))
          : [...current, saved],
      ),
  });
}

export const useAskQuestion = (bookingId: string) =>
  useSaveQuestion(bookingId, (question: NewQuestion) => askVisitQuestion(bookingId, question));

export const useAnswerQuestion = (bookingId: string) =>
  useSaveQuestion(bookingId, ({ id, answer }: { id: string; answer: string }) =>
    answerVisitQuestion(bookingId, id, answer),
  );
