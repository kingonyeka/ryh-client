import type { ScreeningAnswer } from './schemas';

/**
 * `passed`: answered, so they go on to pick a start date. `missing`: ask the questions. A "yes"
 * never stops anyone: the answers are for Dr. Dieter and the care team (feedback round 5; the API
 * agrees since 2026-12-18 and no longer expires answers).
 */
export type ScreeningStatus = 'passed' | 'missing';

/** Whether the member has answered the health questions. */
export function screeningStatus(latest: ScreeningAnswer | null): ScreeningStatus {
  return latest ? 'passed' : 'missing';
}
