import { api } from '@/lib/api-client';
import type { SessionResponse } from '@/lib/auth';

import type { SignupDetails } from './schemas';
import type {
  CompleteSignupRequest,
  IdempotentRequestOptions,
  RegistrationResponse,
  ResendCodeRequest,
  VerifyCodeRequest,
  VerifyCodeResponse,
} from './types';

// Identity sign-up endpoints (references/api-reference.md → Sign up). All public: no bearer token.

/**
 * Step 1 (and "Go back and edit"): sends a 6-digit code by email, and by text when there is a
 * phone number. An empty phone is left out of the request.
 */
export function startSignup(details: SignupDetails, { idempotencyKey }: IdempotentRequestOptions) {
  const { phone, ...rest } = details;
  return api<RegistrationResponse>('/auth/register', {
    method: 'POST',
    body: phone ? details : rest,
    idempotencyKey,
    auth: false,
  });
}

/** Step 2: checks the code and returns the token for step 3. */
export function verifyCode(request: VerifyCodeRequest) {
  return api<VerifyCodeResponse>('/auth/register/verify', {
    method: 'POST',
    body: request,
    auth: false,
  });
}

/** Sends a new code; the previous one stops working. */
export function resendCode(request: ResendCodeRequest) {
  return api<RegistrationResponse>('/auth/register/resend', {
    method: 'POST',
    body: request,
    auth: false,
  });
}

/** Step 3: sets the password, creates the account and signs in. */
export function completeSignup(
  request: CompleteSignupRequest,
  { idempotencyKey }: IdempotentRequestOptions,
) {
  return api<SessionResponse>('/auth/register/complete', {
    method: 'POST',
    // "Keep me logged in" isn't part of the sign-up design; the API defaults it to true.
    body: { ...request, rememberMe: true },
    idempotencyKey,
    auth: false,
  });
}
