import { api } from '@/lib/api-client';

import { getGuestSession, guestHeaders, setGuestSession } from './guest-tokens';

/**
 * After signing in or up: moves the assessment taken as a guest onto the account
 * (`POST /assessments/:id/claim`, with the new token and the guest token). The guest token then
 * stops working, so it is forgotten; the id stays so the profile still opens. A failure is
 * ignored: the assessment simply stays a guest one.
 */
export async function claimGuestAssessment() {
  const { assessmentId, assessmentToken } = getGuestSession();
  if (!assessmentId || !assessmentToken) return;
  try {
    await api<unknown>(`/assessments/${encodeURIComponent(assessmentId)}/claim`, {
      method: 'POST',
      headers: guestHeaders('assessmentToken'),
    });
    setGuestSession({ assessmentToken: undefined });
  } catch {
    // Left as a guest assessment; the member can still open it in this tab.
  }
}
