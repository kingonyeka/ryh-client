import type { Page, Route } from '@playwright/test';

// A stand-in for the identity service (references/api-reference.md), so the sign-up journey
// runs without a backend. Responses copy the documented shapes and error codes.

export const VALID_CODE = '482916';
/** Reset-link tokens the mock knows: anything else is `link_invalid`. */
export const RESET_TOKEN = { valid: 'reset-token-valid', expired: 'reset-token-expired' } as const;
/** The sign-in-link token the mock accepts (once): anything else is `link_invalid_or_expired`. */
export const SIGN_IN_LINK_TOKEN = 'sign-in-link-token';
/** The only password the mocked log in accepts for the known account. */
export const VALID_PASSWORD = 'Password12';

const APP_ORIGIN = 'http://localhost:3100';
const RESEND_WAIT_MS = 30_000;
const CODE_ATTEMPTS = 5;
const LOGIN_ATTEMPTS = 3;
const LINK_RESEND_WAIT_MS = 45_000;
const LINK_LIFETIME_MS = 15 * 60_000;

const CORS_HEADERS = {
  'access-control-allow-origin': APP_ORIGIN,
  'access-control-allow-credentials': 'true',
  'access-control-allow-headers':
    'accept, content-type, x-request-id, idempotency-key, authorization',
  'access-control-allow-methods': 'GET, POST, OPTIONS',
};

type Details = { fullName: string; email: string; phone: string };

function inFuture(ms: number) {
  return new Date(Date.now() + ms).toISOString();
}

function user(details: Details) {
  const [firstName = '', ...rest] = details.fullName.trim().split(/\s+/);
  return {
    id: 'user-1',
    fullName: details.fullName,
    // The API splits older accounts' names the same way.
    firstName,
    lastName: rest.join(' '),
    email: details.email.trim().toLowerCase(),
    phone: details.phone.replace(/[^\d+]/g, ''),
    emailVerified: true,
    phoneVerified: true,
    createdAt: new Date().toISOString(),
    avatarUrl: null,
    timeZone: 'America/New_York',
  };
}

export async function mockIdentityApi(page: Page) {
  const state = {
    details: { fullName: 'Jane Test', email: 'test@example.com', phone: '+15550142290' } as Details,
    attemptsRemaining: CODE_ATTEMPTS,
    loginAttemptsRemaining: LOGIN_ATTEMPTS,
    /** When the last sign-in link was sent (ms), for resend_too_soon. */
    linkSentAt: 0,
    /** When the last reset link was asked for (ms), for resend_too_soon. */
    resetSentAt: 0,
    resetTokenUsed: false,
    signInLinkUsed: false,
    isSignedIn: false,
  };

  function registration() {
    return {
      registrationId: 'reg-1',
      email: state.details.email.trim().toLowerCase(),
      phoneMasked: '+1•••••••2290',
      codeExpiresAt: inFuture(10 * 60_000),
      resendAvailableAt: inFuture(RESEND_WAIT_MS),
    };
  }

  function json(route: Route, status: number, body: unknown) {
    return route.fulfill({
      status,
      headers: {
        ...CORS_HEADERS,
        'content-type': status >= 400 ? 'application/problem+json' : 'application/json',
      },
      body: JSON.stringify(body),
    });
  }

  function problem(route: Route, status: number, code: string, detail: string, extra = {}) {
    return json(route, status, {
      type: 'about:blank',
      title: detail,
      status,
      detail,
      code,
      ...extra,
    });
  }

  await page.route('**/v1/**', async (route) => {
    const request = route.request();
    if (request.method() === 'OPTIONS') {
      return route.fulfill({ status: 204, headers: CORS_HEADERS });
    }
    const path = new URL(request.url()).pathname.replace(/^\/v1/, '');
    const body = (request.postData() ? request.postDataJSON() : {}) as Record<string, string>;

    switch (path) {
      case '/auth/register':
        state.details = body as Details;
        state.attemptsRemaining = CODE_ATTEMPTS;
        return json(route, 201, registration());
      case '/auth/register/resend':
        state.attemptsRemaining = CODE_ATTEMPTS;
        return json(route, 200, registration());
      case '/auth/register/verify':
        if (body.code === VALID_CODE) {
          return json(route, 200, {
            registrationToken: 'reg-token',
            expiresAt: inFuture(30 * 60_000),
          });
        }
        state.attemptsRemaining -= 1;
        return problem(route, 400, 'code_invalid', 'That code is wrong or has expired', {
          attemptsRemaining: state.attemptsRemaining,
        });
      case '/auth/register/complete':
        state.isSignedIn = true;
        return json(route, 201, {
          accessToken: 'access-token',
          accessTokenExpiresAt: inFuture(15 * 60_000),
          user: user(state.details),
        });
      case '/auth/login':
        if (body.email?.trim().toLowerCase() !== state.details.email) {
          return problem(route, 404, 'account_not_found', "We couldn't find that account", {
            maskedEmail: 't•••@example.com',
          });
        }
        if (body.password !== VALID_PASSWORD) {
          state.loginAttemptsRemaining -= 1;
          return problem(route, 401, 'invalid_password', "That password doesn't match", {
            attemptsRemaining: state.loginAttemptsRemaining,
          });
        }
        state.isSignedIn = true;
        return json(route, 200, {
          accessToken: 'access-token',
          accessTokenExpiresAt: inFuture(15 * 60_000),
          user: user(state.details),
        });
      case '/auth/magic-link': {
        if (body.email?.trim().toLowerCase() !== state.details.email) {
          return problem(route, 404, 'account_not_found', "We couldn't find that account", {
            maskedEmail: 't•••@example.com',
          });
        }
        const waitMs = state.linkSentAt + LINK_RESEND_WAIT_MS - Date.now();
        if (waitMs > 0) {
          return problem(route, 429, 'resend_too_soon', 'Please wait before asking again', {
            retryAfterSeconds: Math.ceil(waitMs / 1000),
          });
        }
        state.linkSentAt = Date.now();
        return json(route, 202, {
          email: state.details.email,
          expiresAt: inFuture(LINK_LIFETIME_MS),
          resendAvailableAt: inFuture(LINK_RESEND_WAIT_MS),
        });
      }
      case '/auth/magic-link/verify':
        if (body.token !== SIGN_IN_LINK_TOKEN || state.signInLinkUsed) {
          return problem(
            route,
            400,
            'link_invalid_or_expired',
            'This sign-in link has expired or was already used',
          );
        }
        state.signInLinkUsed = true;
        state.isSignedIn = true;
        return json(route, 200, {
          accessToken: 'access-token',
          accessTokenExpiresAt: inFuture(15 * 60_000),
          user: user(state.details),
        });
      case '/auth/password/forgot': {
        // Always 202, whether or not the account exists (no account discovery).
        const waitMs = state.resetSentAt + LINK_RESEND_WAIT_MS - Date.now();
        if (waitMs > 0) {
          return problem(route, 429, 'resend_too_soon', 'Please wait before asking again', {
            retryAfterSeconds: Math.ceil(waitMs / 1000),
          });
        }
        state.resetSentAt = Date.now();
        return json(route, 202, {
          email: body.email?.trim().toLowerCase(),
          resendAvailableAt: inFuture(LINK_RESEND_WAIT_MS),
        });
      }
      case '/auth/password/reset/check':
      case '/auth/password/reset': {
        if (body.token === RESET_TOKEN.expired || state.resetTokenUsed) {
          return problem(route, 410, 'reset_link_expired', 'This link has expired', {
            email: state.details.email,
            sentAt: new Date(Date.now() - 60 * 60_000).toISOString(),
            expiredAt: new Date(Date.now() - 30 * 60_000).toISOString(),
          });
        }
        if (body.token !== RESET_TOKEN.valid) {
          return problem(route, 400, 'link_invalid', 'This reset link is not valid');
        }
        if (path === '/auth/password/reset/check') {
          return json(route, 200, { email: state.details.email });
        }
        // Works once, and signs every device out.
        state.resetTokenUsed = true;
        state.isSignedIn = false;
        return json(route, 200, { passwordUpdated: true });
      }
      case '/auth/refresh':
        return state.isSignedIn
          ? json(route, 200, {
              accessToken: 'access-token-2',
              accessTokenExpiresAt: inFuture(15 * 60_000),
            })
          : problem(route, 401, 'session_expired', 'Please log in again');
      case '/account/me':
        return json(route, 200, {
          ...user(state.details),
          hasPassword: true,
          passwordChangedAt: new Date().toISOString(),
        });
      case '/auth/logout':
        state.isSignedIn = false;
        return route.fulfill({ status: 204, headers: CORS_HEADERS });
      default:
        return problem(route, 404, 'route_not_found', 'No such endpoint');
    }
  });
}
