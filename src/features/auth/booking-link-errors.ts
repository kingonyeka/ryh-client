import { ApiError, getErrorCode, getFieldErrors } from '@/lib/api-client';

// Booking sign-in link codes (references/api-reference.md → Booking sign-in link).
export const BOOKING_LINK_ERROR = {
  linkExpired: 'link_expired',
  codeInvalid: 'code_invalid',
  tooManyAttempts: 'too_many_attempts',
  challengeNotFound: 'challenge_not_found',
  resendTooSoon: 'resend_too_soon',
  passwordContainsEmail: 'password_contains_email',
} as const;

export type BookingLinkErrorMessage = { title: string; body: string };

/** "2 tries left." from a code_invalid error, or nothing if the API didn't say. */
function triesLeft(error: unknown) {
  const remaining = error instanceof ApiError ? error.problem.attemptsRemaining : undefined;
  if (typeof remaining !== 'number') return '';
  return ` ${remaining} ${remaining === 1 ? 'try' : 'tries'} left.`;
}

/** Friendly words for a failed confirm or resend. Never the raw error. */
export function describeBookingLinkError(error: unknown): BookingLinkErrorMessage {
  switch (getErrorCode(error)) {
    case BOOKING_LINK_ERROR.codeInvalid:
      return {
        title: 'That code is invalid or has expired',
        body: `Check the latest code we sent.${triesLeft(error)}`,
      };
    case BOOKING_LINK_ERROR.tooManyAttempts:
      return { title: 'Too many tries', body: 'Send yourself a new code to try again.' };
    case BOOKING_LINK_ERROR.challengeNotFound:
      return {
        title: 'This sign-in has expired',
        body: 'Open the link from your email again.',
      };
    default:
      return {
        title: "We couldn't sign you in",
        body: 'Please check your connection and try again.',
      };
  }
}

/** The message under the password field, if the API turned the password down. */
export function passwordErrorOf(error: unknown) {
  if (getErrorCode(error) === BOOKING_LINK_ERROR.passwordContainsEmail) {
    return "Don't use your email address in your password.";
  }
  return getFieldErrors(error).password;
}
