import type { ScreeningAnswer } from './schemas';

/** `passed`: may hold a place. `not_eligible`: a consultation first. `missing`: ask the questions. */
export type ScreeningStatus = 'passed' | 'not_eligible' | 'missing';

// The API counts the latest answer for 90 days, pass or not; after that it asks again
// (ryh-api coaching ScreeningService: SCREENING_VALID_DAYS).
const ANSWER_VALID_DAYS = 90;
const DAY_MS = 86_400_000;

/** Where the member stands, the way the API decides it when they hold a place. */
export function screeningStatus(latest: ScreeningAnswer | null, now: Date): ScreeningStatus {
  if (!latest) return 'missing';
  const age = now.getTime() - Date.parse(latest.answeredAt);
  if (age >= ANSWER_VALID_DAYS * DAY_MS) return 'missing';
  return latest.eligible ? 'passed' : 'not_eligible';
}
