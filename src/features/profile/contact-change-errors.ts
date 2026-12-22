import { ApiError, getErrorCode, getFieldErrors } from '@/lib/api-client';
import { describeRateLimit } from '@/lib/rate-limit';

import type { ContactKind } from './api';

// Changing an email or mobile number (references/api-reference.md → Changing email or mobile
// number): the API's codes, in our words.
export const CONTACT_CHANGE_ERROR = {
  unchanged: 'unchanged',
  emailTaken: 'email_taken',
  phoneTaken: 'phone_taken',
  resendTooSoon: 'resend_too_soon',
  codeInvalid: 'code_invalid',
  tooManyAttempts: 'too_many_attempts',
  /** No code was sent, or it was already used. */
  noPendingChange: 'no_pending_change',
} as const;

const NOUN: Record<ContactKind, string> = { email: 'email', phone: 'mobile number' };
const ASK_FOR_ANOTHER = 'Send a new code and try again.';

/** The message under the new email or number, for a problem with what was typed. */
export function describeAddressError(kind: ContactKind, error: unknown): string | undefined {
  switch (getErrorCode(error)) {
    case CONTACT_CHANGE_ERROR.unchanged:
      return `That's already your ${NOUN[kind]}.`;
    case CONTACT_CHANGE_ERROR.emailTaken:
      return 'Another account uses this email. Please use a different one.';
    case CONTACT_CHANGE_ERROR.phoneTaken:
      return 'Another account uses this number. Please use a different one.';
    default:
      return getFieldErrors(error)[kind];
  }
}

/** The message under the code boxes, for a problem with the code itself. */
export function describeCodeError(error: unknown): string | undefined {
  switch (getErrorCode(error)) {
    case CONTACT_CHANGE_ERROR.codeInvalid: {
      const left = error instanceof ApiError ? error.problem.attemptsRemaining : undefined;
      if (left === 0) return `That code is wrong or has expired. ${ASK_FOR_ANOTHER}`;
      const tries =
        typeof left === 'number' ? ` ${left} ${left === 1 ? 'try' : 'tries'} left.` : '';
      return `That code is wrong or has expired.${tries}`;
    }
    case CONTACT_CHANGE_ERROR.tooManyAttempts:
      return `Too many wrong codes. ${ASK_FOR_ANOTHER}`;
    case CONTACT_CHANGE_ERROR.noPendingChange:
      return `That code no longer works. ${ASK_FOR_ANOTHER}`;
    default:
      return undefined;
  }
}

/** Anything else: a box in the dialog. */
export function describeContactProblem(error: unknown, title: string) {
  return describeRateLimit(error) ?? { title, body: 'Please check your connection and try again.' };
}
