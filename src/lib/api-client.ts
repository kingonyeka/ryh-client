import { env } from '@/env';

import {
  getAccessToken,
  isSessionKnown,
  mightHaveSession,
  setAccessToken,
} from './auth/token-store';
import type { RefreshResponse } from './auth/types';

/** A field the API rejected, from a `400 validation_failed` response. */
export type FieldProblem = { field: string; message: string };

/** RFC 9457 problem details, as returned by every ryh-api service. */
export interface ProblemDetails {
  type?: string;
  title?: string;
  status?: number;
  /** Written for people; safe to show as-is. */
  detail?: string;
  /** Stable machine-readable reason. Branch on this, never on `title` or `detail`. */
  code?: string;
  requestId?: string;
  /** Ties the error to the server logs; quote it to support. */
  traceId?: string;
  errors?: FieldProblem[];
  attemptsRemaining?: number;
  retryAfterSeconds?: number;
  [key: string]: unknown;
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly problem: ProblemDetails,
  ) {
    super(problem.title ?? `Request failed with status ${status}`);
    this.name = 'ApiError';
  }

  get code() {
    return this.problem.code;
  }
}

const VALIDATION_FAILED = 'validation_failed';

/** Field messages from a `400 validation_failed`, keyed by field name. */
export function getFieldErrors(error: unknown): Record<string, string> {
  if (!(error instanceof ApiError) || error.code !== VALIDATION_FAILED) return {};
  return Object.fromEntries(
    (error.problem.errors ?? []).map(({ field, message }) => [field, message]),
  );
}

/** The API error code, or undefined for network failures and non-API errors. */
export function getErrorCode(error: unknown) {
  return error instanceof ApiError ? error.code : undefined;
}

type ApiOptions = Omit<RequestInit, 'body' | 'headers'> & {
  body?: unknown;
  headers?: Record<string, string>;
  /** Send on every POST that creates something (orders, payments, bookings). */
  idempotencyKey?: string;
  /**
   * Send the access token when there is one, restoring the session first after a page load, and
   * refresh it once if it has expired. Off for the session endpoints themselves, and for public
   * ones: they shouldn't wait for the session.
   */
  auth?: boolean;
};

const REFRESH_PATH = '/auth/refresh';
const TOKEN_EXPIRED = 'token_expired';
const UNAUTHORIZED = 401;
const NO_CONTENT = 204;
/** How private endpoints answer a stranger: no token (401), or nothing to see here (404). */
const REFUSED_TO_STRANGERS = new Set([UNAUTHORIZED, 404]);

function send(
  path: string,
  { body, headers, idempotencyKey, auth: _auth, ...init }: ApiOptions,
  token: string | null,
) {
  // Files go as multipart form data; the browser sets that Content-Type with its boundary.
  const isForm = body instanceof FormData;
  const isJson = body !== undefined && !isForm;
  return fetch(`${env.NEXT_PUBLIC_API_URL}${path}`, {
    ...init,
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      'x-request-id': crypto.randomUUID(),
      ...(isJson && { 'Content-Type': 'application/json' }),
      ...(idempotencyKey && { 'Idempotency-Key': idempotencyKey }),
      ...(token && { Authorization: `Bearer ${token}` }),
      ...headers,
    },
    body: isForm ? body : isJson ? JSON.stringify(body) : undefined,
  });
}

/** The gateway (Kong) answers some errors itself: a 429 with no `code` is its rate limit. */
export const RATE_LIMITED = 'rate_limited';
const TOO_MANY_REQUESTS = 429;
const RETRY_AFTER_HEADER = 'Retry-After';

/** Whole seconds from a `Retry-After` header, or undefined when missing or an HTTP date. */
function parseRetryAfter(value: string | null) {
  if (value === null || value.trim() === '') return undefined;
  const seconds = Number(value);
  return Number.isFinite(seconds) && seconds >= 0 ? seconds : undefined;
}

/**
 * Services answer with RFC 9457 problem details. The gateway's own errors (rate limit, body too
 * large) are just `{ "message": "…" }` with no `code`, so they're reshaped into the same form.
 */
function toProblem(res: Response, data: unknown): ProblemDetails {
  const problem = (typeof data === 'object' && data !== null ? data : {}) as ProblemDetails;
  if (problem.code !== undefined) return problem;

  const message = typeof problem.message === 'string' ? problem.message : undefined;
  const isRateLimited = res.status === TOO_MANY_REQUESTS;
  return {
    ...problem,
    title: problem.title ?? message,
    detail: problem.detail ?? message,
    ...(isRateLimited && { code: RATE_LIMITED }),
    retryAfterSeconds:
      problem.retryAfterSeconds ?? parseRetryAfter(res.headers.get(RETRY_AFTER_HEADER)),
  };
}

async function readResponse<T>(res: Response): Promise<T> {
  if (res.status === NO_CONTENT) return undefined as T;

  const data: unknown = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, toProblem(res, data));
  return data as T;
}

/**
 * After a page load the access token is gone from memory, even for someone who is signed in. Asking
 * for their booking or order without it would answer "not found", so the session comes first.
 * Returns why that couldn't be checked, if it couldn't.
 */
async function restoreSession(): Promise<{ error: unknown } | undefined> {
  if (isSessionKnown()) return undefined;
  try {
    await refreshAccessToken();
    return undefined;
  } catch (error) {
    return { error };
  }
}

/** Sends the request with the access token, refreshing it once if it has expired. */
async function request<T>(
  path: string,
  options: ApiOptions,
  read: (res: Response) => Promise<T>,
): Promise<T> {
  const useAuth = options.auth ?? true;
  const unchecked = useAuth ? await restoreSession() : undefined;
  const token = useAuth ? getAccessToken() : null;
  const res = await send(path, options, token);

  // Refused, but maybe only because we couldn't tell who's asking: report that, so it's retried.
  if (unchecked && REFUSED_TO_STRANGERS.has(res.status)) throw unchecked.error;

  if (res.status === UNAUTHORIZED && token) {
    try {
      return await read(res);
    } catch (error) {
      if (getErrorCode(error) !== TOKEN_EXPIRED) throw error;
      // Expired access token: refresh once, then retry the original request.
      const freshToken = await refreshAccessToken();
      if (!freshToken) throw error;
      return read(await send(path, options, freshToken));
    }
  }

  return read(res);
}

export function api<T>(path: string, options: ApiOptions = {}): Promise<T> {
  return request(path, options, (res) => readResponse<T>(res));
}

/** A file from the API (e.g. a PDF) and the name the API gave it. */
export type ApiFile = { blob: Blob; filename?: string };

const FILENAME_PATTERN = /filename="?([^";]+)"?/i;

async function readFile(res: Response): Promise<ApiFile> {
  if (!res.ok) {
    const data: unknown = await res.json().catch(() => ({}));
    throw new ApiError(res.status, toProblem(res, data));
  }
  const disposition = res.headers.get('Content-Disposition') ?? '';
  return { blob: await res.blob(), filename: FILENAME_PATTERN.exec(disposition)?.[1] };
}

/** Like api(), for endpoints that answer with a file instead of JSON. */
export function apiBlob(
  path: string,
  options: Omit<ApiOptions, 'body' | 'idempotencyKey'> = {},
): Promise<ApiFile> {
  return request(path, { ...options, headers: { Accept: '*/*', ...options.headers } }, readFile);
}

let refreshing: Promise<string | null> | null = null;

/** `409`: another request renewed this session a moment ago (references/api-reference.md). */
const REFRESH_IN_PROGRESS = 'refresh_in_progress';
const REFRESH_RETRY_MS = 1000;

/** A public route the sign-in service answers (its keys): asking it changes nothing. */
const WAKE_PATH = '/.well-known/jwks.json';
/** The gateway waits 15 s for a service; a sleeping one can take a minute to start. */
const WAKE_TRIES = 6;
const WAKE_PAUSE_MS = 1000;
/** A gateway that timed out, or a service still starting (as retry.ts counts them). */
const STILL_STARTING = new Set([408, 502, 503, 504]);

/**
 * Wakes the sign-in service before renewing (feedback round 5). If renewing reached it while it
 * was asleep, the gateway would give up first, but the service would still renew: the new cookie
 * never reaches the browser, the next try sends the old one, and the server ends the session as
 * stolen. Members were signed out coming back from paying. Only "still starting" answers are
 * worth waiting out; anything else (or no connection) goes straight on to renewing.
 */
async function wakeSignIn() {
  const url = `${new URL(env.NEXT_PUBLIC_API_URL).origin}${WAKE_PATH}`;
  for (let attempt = 1; attempt <= WAKE_TRIES; attempt += 1) {
    try {
      const res = await fetch(url, { cache: 'no-store', credentials: 'omit' });
      if (!STILL_STARTING.has(res.status)) return;
    } catch {
      // No connection: waiting won't help, and renewing will say so.
      return;
    }
    if (attempt < WAKE_TRIES) await new Promise((done) => setTimeout(done, WAKE_PAUSE_MS));
  }
}

/** The name other tabs of the app wait on while one of them refreshes. */
export const REFRESH_LOCK = 'ryh-session-refresh';

/**
 * Tabs share the refresh cookie. If two refreshed at once, the second would send the cookie the
 * first had just replaced, and the server would take that for a stolen one and end the session.
 * So tabs take turns; the later one sends the new cookie. Browsers without Web Locks just go.
 */
async function oneTabAtATime<T>(task: () => Promise<T>): Promise<T> {
  if (typeof navigator === 'undefined' || !('locks' in navigator)) return task();
  return await navigator.locks.request(REFRESH_LOCK, task);
}

/**
 * Gets a new access token from the refresh cookie. Only one refresh runs at a time, in this tab
 * and across tabs: the cookie is rotated on every refresh, and two in parallel would look like
 * token reuse and end the session. Resolves to null when there is no valid session.
 */
export function refreshAccessToken(): Promise<string | null> {
  // Nobody has signed in on this browser: there's no cookie to renew, so don't ask.
  if (!refreshing && !mightHaveSession()) {
    setAccessToken(null);
    return Promise.resolve(null);
  }
  refreshing ??= oneTabAtATime(async () => {
    await wakeSignIn();
    const renew = () => api<RefreshResponse>(REFRESH_PATH, { method: 'POST', auth: false });
    try {
      return await renew();
    } catch (error) {
      // Another tab (or a browser without Web Locks) renewed it a moment ago: the server keeps
      // the cookie, so waiting a second and asking once more gets the session.
      if (getErrorCode(error) !== REFRESH_IN_PROGRESS) throw error;
      await new Promise((done) => setTimeout(done, REFRESH_RETRY_MS));
      return renew();
    }
  })
    .then(({ accessToken }) => {
      setAccessToken(accessToken);
      return accessToken;
    })
    .catch((error: unknown) => {
      // Only a 401 (session_expired) means signed out. No connection, a service that's still
      // starting (504) or a rate limit (429) says nothing about the session: those throw.
      if (!(error instanceof ApiError) || error.status !== UNAUTHORIZED) throw error;
      setAccessToken(null);
      return null;
    })
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}
