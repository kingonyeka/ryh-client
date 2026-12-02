import { ApiError, getErrorCode } from '@/lib/api-client';
import { describeRateLimit } from '@/lib/rate-limit';

// Identity error codes the sign-up screens react to (references/api-reference.md → Error codes).
export const SIGNUP_ERROR = {
  validationFailed: 'validation_failed',
  emailRegistered: 'email_already_registered',
  phoneRegistered: 'phone_already_registered',
  registrationNotFound: 'registration_not_found',
  registrationTokenInvalid: 'registration_token_invalid',
  codeInvalid: 'code_invalid',
  tooManyAttempts: 'too_many_attempts',
  resendTooSoon: 'resend_too_soon',
} as const;

/** What the error box offers next. */
export type SignupErrorAction = 'login' | 'restart';

export type SignupErrorMessage = {
  title: string;
  body?: string;
  action?: SignupErrorAction;
};

const FALLBACK: SignupErrorMessage = {
  title: 'Something went wrong',
  body: 'Please check your connection and try again.',
};

const SERVER_ERROR_STATUS = 500;

/** Friendly text for an error from a sign-up call. Never shows raw technical errors. */
export function describeSignupError(error: unknown): SignupErrorMessage {
  if (!(error instanceof ApiError)) return FALLBACK;
  const rateLimit = describeRateLimit(error);
  if (rateLimit) return rateLimit;
  // `detail` is written for people and safe to show; server errors get the generic text.
  const detail = error.status < SERVER_ERROR_STATUS ? error.problem.detail : undefined;
  if (!detail) return FALLBACK;

  switch (error.code) {
    case SIGNUP_ERROR.emailRegistered:
    case SIGNUP_ERROR.phoneRegistered:
      return { title: detail, action: 'login' };
    case SIGNUP_ERROR.registrationNotFound:
    case SIGNUP_ERROR.registrationTokenInvalid:
      return { title: detail, body: 'Please start sign-up again.', action: 'restart' };
    case SIGNUP_ERROR.tooManyAttempts:
      return { title: detail, body: 'Request a new code to try again.' };
    default:
      return { title: detail };
  }
}

// Shared with log in; kept here so sign-up imports stay in one place.
export { getFieldErrors } from '@/lib/api-client';

export function isErrorCode(
  error: unknown,
  code: (typeof SIGNUP_ERROR)[keyof typeof SIGNUP_ERROR],
) {
  return getErrorCode(error) === code;
}
