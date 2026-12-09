import { guestHeaders } from '@/features/checkout';
import { api } from '@/lib/api-client';

import {
  assessmentSchema,
  questionListSchema,
  savedAnswerSchema,
  startedAssessmentSchema,
} from './schemas';

// Health assessment endpoints (references/api-reference.md → Health assessment). Members are
// known by the access token api() adds; guests also send their X-Assessment-Token.

function assessmentPath(id: string) {
  return `/assessments/${encodeURIComponent(id)}`;
}

/** The 6 online questions, in order, with their sections. */
export async function getQuestions() {
  return questionListSchema.parse(await api<unknown>('/assessment/questions'));
}

/** Start: `201` a new assessment (with a guest token for guests), `200` a member's draft. */
export async function createAssessment() {
  return startedAssessmentSchema.parse(await api<unknown>('/assessments', { method: 'POST' }));
}

export async function getAssessment(id: string) {
  return assessmentSchema.parse(
    await api<unknown>(assessmentPath(id), { headers: guestHeaders('assessmentToken') }),
  );
}

/** Saves one answer at once; `null` skips the question. */
export async function saveAnswer(id: string, questionKey: string, value: unknown) {
  return savedAnswerSchema.parse(
    await api<unknown>(`${assessmentPath(id)}/answers/${encodeURIComponent(questionKey)}`, {
      method: 'PUT',
      body: { value },
      headers: guestHeaders('assessmentToken'),
    }),
  );
}
