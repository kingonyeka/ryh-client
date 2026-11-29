import { ApiError } from '@/lib/api-client';

import type { SignupDetails } from './schemas';
import type {
  CompleteSignupRequest,
  IdempotentRequestOptions,
  ResendCodeRequest,
  StartSignupResponse,
  VerifyCodeRequest,
  VerifyCodeResponse,
} from './types';

// The auth strategy is undecided and ryh-api's sign-up endpoints aren't known yet, so these are
// typed mocks. Each keeps the signature the real call will have.
export const MOCK_LATENCY_MS = 800;

/** The only code the mock accepts (matches the verification email reference, M·SU·07). */
export const MOCK_VALID_CODE = '482916';

// TODO(auth): confirm the status ryh-api returns for a wrong or expired code.
export const INVALID_CODE_STATUS = 422;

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

/** Checks the code. A wrong or expired code fails with INVALID_CODE_STATUS. */
export async function verifyCode({ code }: VerifyCodeRequest): Promise<VerifyCodeResponse> {
  // TODO(auth): replace with
  // api<VerifyCodeResponse>('<endpoint tbd>', { method: 'POST', body: { registrationId, code } })
  await wait(MOCK_LATENCY_MS);
  if (code !== MOCK_VALID_CODE) {
    throw new ApiError(INVALID_CODE_STATUS, {
      status: INVALID_CODE_STATUS,
      title: 'Invalid or expired code',
    });
  }
  return { verificationToken: crypto.randomUUID() };
}

/** Sends a new code; earlier codes stop working. */
export async function resendCode(_request: ResendCodeRequest): Promise<void> {
  // TODO(auth): replace with api<void>('<endpoint tbd>', { method: 'POST', body: request })
  await wait(MOCK_LATENCY_MS);
}

/** Sets the password and creates the account. */
export async function completeSignup(
  _request: CompleteSignupRequest,
  _options: IdempotentRequestOptions,
): Promise<void> {
  // TODO(auth): replace with
  // api<void>('<endpoint tbd>', { method: 'POST', body: request, idempotencyKey })
  await wait(MOCK_LATENCY_MS);
}

export function isInvalidCodeError(error: unknown) {
  return error instanceof ApiError && error.status === INVALID_CODE_STATUS;
}
