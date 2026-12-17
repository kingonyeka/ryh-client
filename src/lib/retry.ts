import { ApiError } from './api-client';

// The gateway gives up on a service after 15 seconds; one that's starting up can take longer
// (Render puts idle services to sleep). With TanStack's growing pauses, three more tries cover
// about a minute.
const MAX_RETRIES = 3;
const REQUEST_TIMEOUT = 408;
const UNAVAILABLE = new Set([REQUEST_TIMEOUT, 502, 503, 504]);
const FIRST_SERVER_ERROR = 500;

/** The request never got an answer from the service: no connection, or it isn't up yet. */
export function isTemporaryError(error: unknown) {
  if (error instanceof ApiError) return UNAVAILABLE.has(error.status);
  // What fetch throws when it can't connect.
  return error instanceof TypeError;
}

/** For queries whose own errors (missing, not yours, signed out) won't change on a retry. */
export function retryTemporary(failureCount: number, error: unknown) {
  return isTemporaryError(error) && failureCount < MAX_RETRIES;
}

/** Every other query: once more for anything the service got wrong, never for a refusal (4xx). */
export function retryQuery(failureCount: number, error: unknown) {
  if (isTemporaryError(error)) return failureCount < MAX_RETRIES;
  const isRefusal = error instanceof ApiError && error.status < FIRST_SERVER_ERROR;
  return !isRefusal && failureCount < 1;
}
