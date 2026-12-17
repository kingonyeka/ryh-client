import { guestHeaders } from '@/features/checkout';
import { api, apiBlob, ApiError } from '@/lib/api-client';

import {
  assessmentSchema,
  latestAssessmentSchema,
  profileSchema,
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
  return questionListSchema.parse(await api<unknown>('/assessment/questions', { auth: false }));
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

/** The scored profile. `409 assessment_not_submitted` while it's still a draft. */
export async function getProfile(id: string) {
  return profileSchema.parse(
    await api<unknown>(`${assessmentPath(id)}/profile`, {
      headers: guestHeaders('assessmentToken'),
    }),
  );
}

const NOT_FOUND = 404;

/** The signed-in member's latest profile, or null if they haven't submitted an assessment. */
export async function getLatestAssessment() {
  try {
    return latestAssessmentSchema.parse(await api<unknown>('/assessments/latest'));
  } catch (error) {
    if (error instanceof ApiError && error.status === NOT_FOUND) return null;
    throw error;
  }
}

/** Scores the answers and returns the profile. `400 nothing_answered` if everything was skipped. */
export async function submitAssessment(id: string) {
  return profileSchema.parse(
    await api<unknown>(`${assessmentPath(id)}/submit`, {
      method: 'POST',
      headers: guestHeaders('assessmentToken'),
    }),
  );
}

export type ProfileEmailRecipient = { email: string; fullName?: string };

/**
 * "Email me my profile" (PDF attached). Members always get it at their account email, so they
 * send no recipient; guests say where. `202 { sentTo }`, `429 too_many_emails` after 3 an hour.
 */
export async function emailProfile(id: string, recipient?: ProfileEmailRecipient) {
  return api<{ sentTo: string }>(`${assessmentPath(id)}/profile/email`, {
    method: 'POST',
    body: recipient ?? {},
    headers: guestHeaders('assessmentToken'),
  });
}

/** "Download PDF": the file and the name the API gave it. */
export function downloadProfilePdf(id: string) {
  return apiBlob(`${assessmentPath(id)}/profile/pdf`, { headers: guestHeaders('assessmentToken') });
}
