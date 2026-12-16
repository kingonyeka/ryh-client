import { api } from '@/lib/api-client';

import { joinSchema, visitQuestionSchema, visitQuestionsSchema, visitRoomSchema } from './schemas';

// The signed-in member's visit (api() sends their token).

const visitPath = (bookingId: string) => `/bookings/${encodeURIComponent(bookingId)}/visit`;

export async function getVisitRoom(bookingId: string) {
  return visitRoomSchema.parse(await api<unknown>(visitPath(bookingId)));
}

/**
 * "I'm here". The only moment the API takes the answer about the transcript.
 * `409 too_early`, `visit_over`.
 */
export async function checkIn(bookingId: string, transcriptConsent: boolean) {
  return visitRoomSchema.parse(
    await api<unknown>(`${visitPath(bookingId)}/check-in`, {
      method: 'POST',
      body: { transcriptConsent },
    }),
  );
}

/** The room and a personal token, once let in. `409 not_admitted`, `visit_over`; `502`. */
export async function joinVisit(bookingId: string) {
  return joinSchema.parse(await api<unknown>(`${visitPath(bookingId)}/join`, { method: 'POST' }));
}

export async function getVisitQuestions(bookingId: string) {
  return visitQuestionsSchema.parse(await api<unknown>(`${visitPath(bookingId)}/questions`))
    .questions;
}

export type NewQuestion = {
  /** One per question, kept on a retry so it isn't sent twice. */
  clientId: string;
  prompt: string;
};

export async function askVisitQuestion(bookingId: string, question: NewQuestion) {
  return visitQuestionSchema.parse(
    await api<unknown>(`${visitPath(bookingId)}/questions`, { method: 'POST', body: question }),
  );
}

export async function answerVisitQuestion(bookingId: string, questionId: string, answer: string) {
  return visitQuestionSchema.parse(
    await api<unknown>(
      `${visitPath(bookingId)}/questions/${encodeURIComponent(questionId)}/answer`,
      { method: 'POST', body: { answer } },
    ),
  );
}
