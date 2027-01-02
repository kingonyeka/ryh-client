import { api } from '@/lib/api-client';
import { retryTemporary } from '@/lib/retry';

import { getGuestSession, guestHeaders, setGuestSession } from './guest-tokens';

const FIRST_PAUSE_MS = 1000;

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * After signing in or up: moves the assessment taken as a guest onto the account
 * (`POST /assessments/:id/claim`, with the new token and the guest token). The guest token then
 * stops working, so it is forgotten; the id stays so the profile still opens. A service that's
 * starting up is asked again; a refusal isn't, and the assessment stays a guest one. Says whether
 * it moved.
 */
export async function claimGuestAssessment(): Promise<boolean> {
  for (let failures = 0; ; failures += 1) {
    // Read each time: logging out meanwhile forgets it, so it can't go to the next person.
    const { assessmentId, assessmentToken } = getGuestSession();
    if (!assessmentId || !assessmentToken) return false;
    try {
      await api<unknown>(`/assessments/${encodeURIComponent(assessmentId)}/claim`, {
        method: 'POST',
        headers: guestHeaders('assessmentToken'),
      });
      setGuestSession({ assessmentToken: undefined });
      return true;
    } catch (error) {
      if (!retryTemporary(failures, error)) return false;
      await pause(FIRST_PAUSE_MS * 2 ** failures);
    }
  }
}
