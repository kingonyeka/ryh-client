import { getFieldErrors } from '@/lib/api-client';

import type { IntakeAnswers } from './api';
import type { IntakeQuestion } from './schemas';

export const REQUIRED_MESSAGE = 'Please answer this question.';
const NUMBER_MESSAGE = 'Enter a number, e.g. 6.';
const ANSWER_FIELD = /^answers\.(\d+)\./;

/** What the member has typed, by question; questions they haven't touched aren't in it. */
export type Drafts = Record<string, string>;

const saved = (question: IntakeQuestion) => question.answer ?? '';

export const valueOf = (question: IntakeQuestion, drafts: Drafts) =>
  drafts[question.id] ?? saved(question);

function isInvalid(question: IntakeQuestion, drafts: Drafts) {
  return question.kind === 'number' && Number.isNaN(Number(valueOf(question, drafts)));
}

/**
 * The answers to save: those that differ from what the API holds (it trims them, so spaces don't
 * count). A number that isn't one stays out: the API would refuse the good answers with it.
 */
export function changedAnswers(questions: readonly IntakeQuestion[], drafts: Drafts) {
  return questions
    .filter(
      (question) =>
        valueOf(question, drafts).trim() !== saved(question) && !isInvalid(question, drafts),
    )
    .map((question) => ({ questionId: question.id, value: valueOf(question, drafts) }));
}

export const countAnswered = (questions: readonly IntakeQuestion[]) =>
  questions.filter((question) => question.answer).length;

export function invalidAnswers(questions: readonly IntakeQuestion[], drafts: Drafts) {
  const invalid = questions.filter((question) => isInvalid(question, drafts));
  return Object.fromEntries(invalid.map((question) => [question.id, NUMBER_MESSAGE]));
}

export function missingAnswers(questions: readonly IntakeQuestion[], drafts: Drafts) {
  const missing = questions.filter(
    (question) => question.required && !valueOf(question, drafts).trim(),
  );
  return Object.fromEntries(missing.map((question) => [question.id, REQUIRED_MESSAGE]));
}

/**
 * A rejected answer's message by question. The API names the answer by its place in the request
 * ("answers.0.value"), and an unanswered required question by its id.
 */
export function rejectedAnswers(error: unknown, sent: IntakeAnswers | undefined) {
  return Object.fromEntries(
    Object.entries(getFieldErrors(error)).map(([field, message]) => {
      const place = ANSWER_FIELD.exec(field)?.[1];
      const questionId = place && sent?.answers[Number(place)]?.questionId;
      return questionId ? [questionId, message] : [field, REQUIRED_MESSAGE];
    }),
  );
}
