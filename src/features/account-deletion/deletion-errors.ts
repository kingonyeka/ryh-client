import { ApiError, getErrorCode } from '@/lib/api-client';
import { describeRateLimit } from '@/lib/rate-limit';

export const DELETION_ERROR = {
  codeInvalid: 'code_invalid',
  tooManyAttempts: 'too_many_attempts',
  resendTooSoon: 'resend_too_soon',
  /** No code was sent, or it was already used. */
  noCode: 'no_pending_deletion',
  alreadyScheduled: 'deletion_already_scheduled',
} as const;

const ASK_FOR_ANOTHER = 'Send a new code and try again.';

/** The message under the boxes, for an error about the code itself. */
export function describeCodeError(error: unknown): string | undefined {
  switch (getErrorCode(error)) {
    case DELETION_ERROR.codeInvalid: {
      const left = error instanceof ApiError ? error.problem.attemptsRemaining : undefined;
      if (left === 0) return `That code is wrong or has expired. ${ASK_FOR_ANOTHER}`;
      const tries = left === undefined ? '' : ` ${left} ${left === 1 ? 'try' : 'tries'} left.`;
      return `That code is wrong or has expired.${tries}`;
    }
    case DELETION_ERROR.tooManyAttempts:
      return `Too many wrong codes. ${ASK_FOR_ANOTHER}`;
    case DELETION_ERROR.noCode:
      return `That code no longer works. ${ASK_FOR_ANOTHER}`;
    default:
      return undefined;
  }
}

/** Everything else: a box in the dialog. */
export function describeDeletionError(error: unknown, title: string) {
  return describeRateLimit(error) ?? { title, body: 'Please check your connection and try again.' };
}
