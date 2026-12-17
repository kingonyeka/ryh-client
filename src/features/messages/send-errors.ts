import { ApiError, getErrorCode, RATE_LIMITED } from '@/lib/api-client';

const MESSAGING_NOT_AVAILABLE = 'messaging_not_available';
const ATTACHMENT_NOT_FOUND = 'attachment_not_found';

/** The API's limit. */
export const MAX_MESSAGE_LENGTH = 5000;
export const NO_ACCESS_COPY =
  'You can message the care team once you book a call or join a course.';

/** They never paid, or a refund or cancellation ended it: the API says which. */
export function accessProblem(error: unknown) {
  if (getErrorCode(error) !== MESSAGING_NOT_AVAILABLE) return undefined;
  const detail = error instanceof ApiError ? error.problem.detail : undefined;
  return detail ? `${detail}.`.replace(/\.\.$/, '.') : NO_ACCESS_COPY;
}

export function sendProblem(error: unknown) {
  const code = getErrorCode(error);
  if (code === ATTACHMENT_NOT_FOUND) return 'Please remove the files and add them again.';
  if (code === RATE_LIMITED) return 'You sent a lot at once. Please wait a minute and try again.';
  return 'Your words are still here. Please check your connection and try again.';
}
