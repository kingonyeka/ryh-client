import type { SignupDetails } from './schemas';
import type { IdempotentRequestOptions, StartSignupResponse } from './types';

// The auth strategy is undecided and ryh-api's sign-up endpoints aren't known yet, so these are
// typed mocks. Each keeps the signature the real call will have.
export const MOCK_LATENCY_MS = 800;

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Starts a registration and sends the 6-digit code by text and email. */
export async function startSignup(
  _details: SignupDetails,
  _options: IdempotentRequestOptions,
): Promise<StartSignupResponse> {
  // TODO(auth): replace with
  // api<StartSignupResponse>('<endpoint tbd>', { method: 'POST', body: details, idempotencyKey })
  await wait(MOCK_LATENCY_MS);
  return { registrationId: crypto.randomUUID() };
}
