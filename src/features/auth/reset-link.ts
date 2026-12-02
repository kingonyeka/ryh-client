import { ApiError, getErrorCode } from '@/lib/api-client';

// Reset-link codes (references/api-reference.md → Forgot password).
export const RESET_ERROR = {
  linkExpired: 'reset_link_expired',
  linkInvalid: 'link_invalid',
} as const;

/** Why the emailed reset link can't be used: FP·05 "expired", or not valid at all. */
export type ResetLinkProblem =
  { kind: 'expired'; email?: string; sentAt?: string; expiredAt?: string } | { kind: 'invalid' };

function stringField(error: ApiError, field: string) {
  const value = error.problem[field];
  return typeof value === 'string' ? value : undefined;
}

/** The link problem behind an API error, or undefined for any other error. */
export function getResetLinkProblem(error: unknown): ResetLinkProblem | undefined {
  const code = getErrorCode(error);
  if (code === RESET_ERROR.linkInvalid) return { kind: 'invalid' };
  if (code === RESET_ERROR.linkExpired && error instanceof ApiError) {
    return {
      kind: 'expired',
      email: stringField(error, 'email'),
      sentAt: stringField(error, 'sentAt'),
      expiredAt: stringField(error, 'expiredAt'),
    };
  }
  return undefined;
}

type TimeOptions = { locale?: string; timeZone?: string };

/** "9:12 AM" in the patient's own time zone (FP·05 draws no zone name). */
export function formatLinkTime(isoTime: string, { locale, timeZone }: TimeOptions = {}) {
  const time = Date.parse(isoTime);
  if (Number.isNaN(time)) return undefined;
  return new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit', timeZone }).format(
    time,
  );
}

/** "Sent at 9:12 AM · expired at 9:42 AM", or undefined when either time is missing. */
export function describeLinkTimes(
  sentAt: string | undefined,
  expiredAt: string | undefined,
  options?: TimeOptions,
) {
  const sent = sentAt && formatLinkTime(sentAt, options);
  const expired = expiredAt && formatLinkTime(expiredAt, options);
  if (!sent || !expired) return undefined;
  return `Sent at ${sent} · expired at ${expired}`;
}
