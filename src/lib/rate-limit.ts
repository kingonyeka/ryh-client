import { ApiError, RATE_LIMITED } from './api-client';

/** "42 seconds", "1 second", or "a moment" when the wait isn't known. */
export function secondsToWait(retryAfterSeconds: unknown) {
  if (typeof retryAfterSeconds !== 'number') return 'a moment';
  const seconds = Math.max(1, Math.ceil(retryAfterSeconds));
  return `${seconds} ${seconds === 1 ? 'second' : 'seconds'}`;
}

/** How long the API asked us to wait (`retryAfterSeconds`), if the error says. */
export function getRetryAfterSeconds(error: unknown) {
  return error instanceof ApiError ? error.problem.retryAfterSeconds : undefined;
}

/**
 * Our own text for the gateway's rate limit (too many sign-in attempts from this network). The
 * gateway's message is technical ("API rate limit exceeded"), so it's never shown.
 */
export function describeRateLimit(error: unknown): { title: string; body: string } | undefined {
  if (!(error instanceof ApiError) || error.code !== RATE_LIMITED) return undefined;
  return {
    title: 'Too many attempts',
    body: `Please wait ${secondsToWait(error.problem.retryAfterSeconds)} and try again.`,
  };
}
