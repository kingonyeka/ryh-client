import type { SafetyAnswers } from './safety-steps';

/*
 * A guest's safety answers, until they have an account. Holding a place needs a member's own
 * answers, and the API doesn't link a guest's to a new account, so they're sent again after
 * sign-up. Health data: kept in memory only, never in storage or the URL. A reload (Google
 * sign-in, an emailed link) forgets them, and the questions are asked again.
 */
export type PendingAnswers = { answers: SafetyAnswers; eligible: boolean };

let pending: PendingAnswers | null = null;

export const getPendingAnswers = () => pending;

export function setPendingAnswers(next: PendingAnswers | null) {
  pending = next;
}
