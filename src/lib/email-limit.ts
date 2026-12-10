import { getErrorCode } from './api-client';
import { getRetryAfterSeconds } from './rate-limit';

// "Email me" endpoints allow 3 sends of the same thing an hour (references/api-reference.md).
export const TOO_MANY_EMAILS = 'too_many_emails';
const SECONDS_PER_MINUTE = 60;

/**
 * "You've emailed {what} 3 times this hour…" for a `429 too_many_emails`, with the wait when the
 * API gives one. null for any other error.
 */
export function emailLimitMessage(error: unknown, what: string) {
  if (getErrorCode(error) !== TOO_MANY_EMAILS) return null;
  const seconds = getRetryAfterSeconds(error);
  if (typeof seconds !== 'number') {
    return `You've emailed ${what} 3 times this hour. Please try again later.`;
  }
  const minutes = Math.max(1, Math.ceil(seconds / SECONDS_PER_MINUTE));
  return `You've emailed ${what} 3 times this hour. Try again in ${minutes} ${
    minutes === 1 ? 'minute' : 'minutes'
  }.`;
}
