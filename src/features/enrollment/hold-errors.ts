import { getErrorCode, ApiError } from '@/lib/api-client';

import { formatMoment } from './format';

/** Friendly words for a place that couldn't be held (POST …/holds). */
export function holdErrorMessage(error: unknown) {
  const extra = error instanceof ApiError ? error.problem : {};
  switch (getErrorCode(error)) {
    case 'cohort_full':
      return 'That start date just filled up. Please pick another one.';
    case 'signups_not_open':
      return typeof extra.signupsOpenAt === 'string'
        ? `Sign-ups for that date open ${formatMoment(extra.signupsOpenAt)}.`
        : "Sign-ups for that date aren't open yet.";
    case 'waitlist_priority':
      return typeof extra.opensToEveryoneAt === 'string'
        ? `People on the waitlist choose first. Sign-ups open to everyone ${formatMoment(extra.opensToEveryoneAt)}.`
        : 'People on the waitlist choose first. Sign-ups open to everyone soon.';
    case 'signups_closed':
      return "That start date isn't taking sign-ups any more. Please pick another one.";
    case 'already_enrolled':
      return "You're already in that cohort. Your dashboard has everything.";
    default:
      return "We couldn't hold your place. Please check your connection and try again.";
  }
}
