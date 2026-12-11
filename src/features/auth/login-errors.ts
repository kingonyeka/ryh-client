import { ApiError } from '@/lib/api-client';
import { describeRateLimit, secondsToWait } from '@/lib/rate-limit';

// Identity error codes the log-in screens react to: log in and the sign-in link
// (references/api-reference.md → Error codes).
export const LOGIN_ERROR = {
  accountNotFound: 'account_not_found',
  invalidPassword: 'invalid_password',
  accountLocked: 'account_locked',
  passwordNotSet: 'password_not_set',
  accountDisabled: 'account_disabled',
  resendTooSoon: 'resend_too_soon',
  /** The emailed sign-in link was expired, used, replaced or made up. */
  linkInvalidOrExpired: 'link_invalid_or_expired',
} as const;

export type LoginErrorMessage = {
  title: string;
  body?: string;
  /** Message under the password field (LI·02). */
  passwordError?: string;
  /** Offer "Create an account" (LI·03). */
  canCreateAccount?: boolean;
};

const FALLBACK: LoginErrorMessage = {
  title: 'Something went wrong',
  body: 'Please check your connection and try again.',
};

const SERVER_ERROR_STATUS = 500;
const SECONDS_PER_MINUTE = 60;

function triesLeft(attempts: unknown) {
  if (typeof attempts !== 'number') return '';
  return ` ${attempts} ${attempts === 1 ? 'try' : 'tries'} left before we pause log-in for 15 minutes.`;
}

function minutesUntil(retryAfterSeconds: unknown) {
  if (typeof retryAfterSeconds !== 'number') return 'a few minutes';
  const minutes = Math.max(1, Math.ceil(retryAfterSeconds / SECONDS_PER_MINUTE));
  return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`;
}

/** Friendly text for a failed log in or sign-in link. Never shows raw technical errors. */
export function describeLoginError(error: unknown): LoginErrorMessage {
  if (!(error instanceof ApiError)) return FALLBACK;
  const rateLimit = describeRateLimit(error);
  if (rateLimit) return rateLimit;
  // `detail` is written for people and safe to show; server errors get the generic text.
  const detail = error.status < SERVER_ERROR_STATUS ? error.problem.detail : undefined;
  if (!detail) return FALLBACK;
  const { problem } = error;

  switch (error.code) {
    case LOGIN_ERROR.invalidPassword:
      return {
        title: detail,
        body: `Check it and try again, or reset it.${triesLeft(problem.attemptsRemaining)}`,
        passwordError: 'Incorrect password.',
      };
    case LOGIN_ERROR.accountNotFound: {
      const who =
        typeof problem.maskedEmail === 'string' ? problem.maskedEmail : 'that email address';
      return {
        title: detail,
        body: `No account uses ${who}. Check the spelling, or create an account in under a minute.`,
        canCreateAccount: true,
      };
    }
    // The three below have no design yet: same alert, the API's title and a next step.
    case LOGIN_ERROR.accountLocked:
      return {
        title: detail,
        body: `Try again in ${minutesUntil(problem.retryAfterSeconds)}, or reset your password.`,
      };
    case LOGIN_ERROR.passwordNotSet:
      return {
        title: detail,
        // Apple is hidden until the API supports it, so only Google is offered here.
        body: 'This account signs in with Google. Continue with Google, or email yourself a sign-in link.',
      };
    case LOGIN_ERROR.resendTooSoon:
      return {
        title: detail,
        body: `You can ask for another link in ${secondsToWait(problem.retryAfterSeconds)}.`,
      };
    case LOGIN_ERROR.accountDisabled:
      return { title: detail, body: 'Please contact support for help with your account.' };
    default:
      return { title: detail };
  }
}
