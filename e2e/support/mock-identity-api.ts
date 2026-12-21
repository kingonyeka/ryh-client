import type { Page, Route } from '@playwright/test';

// A stand-in for the identity service (references/api-reference.md), so the sign-up, log-in and
// profile journeys run without a backend. Responses copy the documented shapes and error codes.

export const VALID_CODE = '482916';
/** Reset-link tokens the mock knows: anything else is `link_invalid`. */
export const RESET_TOKEN = { valid: 'reset-token-valid', expired: 'reset-token-expired' } as const;
/** The sign-in-link token the mock accepts (once): anything else is `link_invalid_or_expired`. */
export const SIGN_IN_LINK_TOKEN = 'sign-in-link-token';
/** The only password the mocked log in accepts for the known account (until it's changed). */
export const VALID_PASSWORD = 'Password12';
/** Where an uploaded profile photo "lives"; see mockImageOptimizer. */
export const PHOTO_URL = 'https://res.cloudinary.com/demo/avatars/user-1.jpg';
/** A real 48×32 PNG, small enough to inline, for uploads and image responses. */
export const TEST_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAADAAAAAgCAIAAADbtmxLAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAAMUlEQVRYw+3OMQ0AAAgDsCnmRgSicUE4mlRAU9OvREhISEhISEhISEhISEhISEjo0gIxNax5f+11iwAAAABJRU5ErkJggg==',
  'base64',
);

const APP_ORIGIN = 'http://localhost:3100';
const RESEND_WAIT_MS = 30_000;
const CODE_ATTEMPTS = 5;
const LOGIN_ATTEMPTS = 3;
const LINK_RESEND_WAIT_MS = 45_000;
const LINK_LIFETIME_MS = 15 * 60_000;

/** The member's orders (commerce): the Reset's first installment and a Fit Consultation. */
const ORDERS = [
  {
    id: 'order-reset',
    reference: 'ORD-C7SC8NAZ',
    status: 'active',
    currency: 'USD',
    installmentCount: 3,
    lines: [{ name: '12-Week Metabolic Reset' }],
    payments: [
      {
        id: 'pay-reset-1',
        installmentNumber: 1,
        amount: 54_900,
        receiptNumber: 'RYH-2026-000042',
        paidAt: '2026-12-01T14:41:00.000Z',
      },
    ],
  },
  {
    id: 'order-fit',
    reference: 'ORD-F1TC0NSU',
    status: 'paid',
    currency: 'USD',
    installmentCount: null,
    lines: [{ name: 'Metabolic Reset Fit Consultation' }],
    payments: [
      {
        id: 'pay-fit',
        installmentNumber: null,
        amount: 14_900,
        receiptNumber: 'RYH-2026-000031',
        paidAt: '2026-11-22T15:00:00.000Z',
      },
    ],
  },
];

const RECEIPT = {
  receiptNumber: 'RYH-2026-000042',
  paidAt: '2026-12-01T14:41:00.000Z',
  orderReference: 'ORD-C7SC8NAZ',
  billedTo: 'test@example.com',
  currency: 'USD',
  amount: 54_900,
  refunded: 0,
  paymentMethod: 'Stripe',
  installment: { number: 1, count: 3 },
  lines: [{ name: '12-Week Metabolic Reset', amount: 164_700 }],
};

export const CORS_HEADERS = {
  'access-control-allow-origin': APP_ORIGIN,
  'access-control-allow-credentials': 'true',
  'access-control-allow-headers':
    'accept, content-type, x-request-id, idempotency-key, authorization',
  'access-control-allow-methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
};

// The phone is optional (frontend decision; the real API must accept it missing).
type Details = { fullName: string; email: string; phone?: string };
type ChannelSettings = { email: boolean; sms: boolean; inApp: boolean };
type Preferences = {
  channels: Record<string, ChannelSettings>;
  required: string[];
  quietHours: { enabled: boolean; start: string; end: string };
  timeZone: string;
  isDefault: boolean;
};

function defaultPreferences(): Preferences {
  return {
    channels: {
      visitReminders: { email: true, sms: true, inApp: true },
      reportsAndResults: { email: true, sms: false, inApp: true },
      planReminders: { email: false, sms: false, inApp: true },
      consultationTeamMessages: { email: true, sms: true, inApp: true },
      courseUpdates: { email: true, sms: false, inApp: true },
      paymentsAndReceipts: { email: true, sms: false, inApp: true },
      newsAndOffers: { email: false, sms: false, inApp: false },
    },
    required: ['visitReminders', 'paymentsAndReceipts'],
    quietHours: { enabled: true, start: '21:00', end: '07:00' },
    timeZone: 'America/New_York',
    isDefault: true,
  };
}

/**
 * Answers the image optimiser itself with TEST_PNG, so uploaded photos (PHOTO_URL) show without the
 * dev server fetching anything from the internet.
 */
export async function mockImageOptimizer(page: Page) {
  await page.route('**/_next/image**', (route) =>
    route.fulfill({ status: 200, contentType: 'image/png', body: TEST_PNG }),
  );
}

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
    phone: details.phone ? details.phone.replace(/[^\d+]/g, '') : null,
    emailVerified: true,
    phoneVerified: Boolean(details.phone),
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
    password: VALID_PASSWORD,
    passwordChangedAt: new Date(Date.now() - 90 * 24 * 60 * 60_000).toISOString(),
    avatarUrl: null as string | null,
    /** The photo before the last change, for Undo; undefined when there's nothing to undo. */
    previousAvatarUrl: undefined as string | null | undefined,
    preferences: defaultPreferences(),
    /** Delete my account: the open code (ms it was sent, wrong tries), and the date once confirmed. */
    deletionCode: null as { sentAt: number; attempts: number } | null,
    /** Profile → Change email: the address waiting for its code. */
    pendingEmail: null as string | null,
    /** The bell (GET /v1/notifications): one unread, one read. */
    notifications: [
      {
        id: 'note-photo',
        category: null,
        title: 'Add a photo to your profile',
        body: 'It helps Dr. Dieter recognise you on video visits.',
        link: '/profile',
        readAt: null as string | null,
        createdAt: new Date().toISOString(),
      },
      {
        id: 'note-welcome',
        category: null,
        title: 'Welcome to Reclaim',
        body: null,
        link: null,
        readAt: new Date(Date.now() - 3 * 86_400_000).toISOString() as string | null,
        createdAt: new Date(Date.now() - 3 * 86_400_000).toISOString(),
      },
    ],
    deletionScheduledFor: null as string | null,
  };

  function account() {
    return {
      ...user(state.details),
      avatarUrl: state.avatarUrl,
      hasPassword: true,
      passwordChangedAt: state.passwordChangedAt,
      deletionScheduledFor: state.deletionScheduledFor,
    };
  }

  function changePhoto(next: string | null) {
    state.previousAvatarUrl = state.avatarUrl;
    state.avatarUrl = next;
  }

  function registration() {
    return {
      registrationId: 'reg-1',
      email: state.details.email.trim().toLowerCase(),
      phoneMasked: state.details.phone ? '+1•••••••2290' : null,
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

  // The sign-in service's public keys: the app asks for them to wake it before renewing.
  await page.route('**/.well-known/jwks.json', (route) =>
    route.fulfill({
      status: 200,
      headers: { ...CORS_HEADERS, 'content-type': 'application/json' },
      body: JSON.stringify({ keys: [] }),
    }),
  );

  await page.route('**/v1/**', async (route) => {
    const request = route.request();
    if (request.method() === 'OPTIONS') {
      return route.fulfill({ status: 204, headers: CORS_HEADERS });
    }
    const path = new URL(request.url()).pathname.replace(/^\/v1/, '');
    const method = request.method();
    // The photo upload is multipart; only JSON bodies are read.
    const isJson = request.headers()['content-type']?.includes('application/json');
    const body = (isJson && request.postData() ? request.postDataJSON() : {}) as Record<
      string,
      string
    >;

    const unreadCount = () => state.notifications.filter(({ readAt }) => !readAt).length;
    // POST /v1/notifications/:id/read → the notification and what's still unread.
    const readMatch = /^\/notifications\/([^/]+)\/read$/.exec(path);
    if (method === 'POST' && readMatch) {
      const note = state.notifications.find(({ id }) => id === readMatch[1]);
      if (!note) return problem(route, 404, 'notification_not_found', 'No such notification');
      note.readAt ??= new Date().toISOString();
      return json(route, 200, { ...note, unreadCount: unreadCount() });
    }

    switch (`${method} ${path}`) {
      // The bell (references/api-reference.md → Notifications), newest first.
      case 'GET /notifications':
        return json(route, 200, {
          notifications: state.notifications,
          unreadCount: unreadCount(),
          nextBefore: null,
        });
      case 'POST /notifications/read-all': {
        const updated = unreadCount();
        for (const note of state.notifications) note.readAt ??= new Date().toISOString();
        return json(route, 200, { updated, unreadCount: 0 });
      }
      // Changing email (references/api-reference.md → Changing email or mobile number).
      case 'POST /account/email/change':
        if (body.email === state.details.email) {
          return problem(route, 400, 'unchanged', 'That is already your email');
        }
        state.pendingEmail = body.email ?? null;
        return json(route, 202, {
          kind: 'email',
          sentTo: body.email,
          expiresAt: inFuture(10 * 60_000),
          resendAvailableAt: inFuture(30_000),
        });
      case 'POST /account/email/verify':
        if (!state.pendingEmail) {
          return problem(route, 404, 'no_pending_change', 'No change is waiting');
        }
        if (body.code !== VALID_CODE) {
          return problem(route, 400, 'code_invalid', 'That code is wrong', {
            attemptsRemaining: 4,
          });
        }
        state.details = { ...state.details, email: state.pendingEmail };
        state.pendingEmail = null;
        return json(route, 200, account());
      // What Home asks for; mockPortalApi answers these for members who have something.
      case 'GET /bookings':
        return json(route, 200, { upcoming: [], past: [] });
      case 'GET /coaching/me':
        return json(route, 200, {
          enrolments: [],
          currentEnrolmentId: null,
          hold: null,
          onWaitlist: false,
        });
      case 'GET /certificates':
        return json(route, 200, { certificates: [] });
      case 'GET /courses/mine':
        return json(route, 200, { continue: null, inProgress: [], completed: [], notStarted: [] });
      case 'GET /orders':
        return json(route, 200, { orders: ORDERS, total: ORDERS.length });
      case 'GET /orders/order-reset/payments/pay-reset-1/receipt':
        return json(route, 200, RECEIPT);
      case 'POST /orders/order-reset/payments/pay-reset-1/receipt/email':
        return json(route, 202, { sentTo: RECEIPT.billedTo });
      case 'PATCH /account/profile': {
        const [firstName = '', ...rest] = state.details.fullName.split(' ');
        const next = { firstName, lastName: rest.join(' '), ...body };
        state.details = { ...state.details, fullName: `${next.firstName} ${next.lastName}` };
        return json(route, 200, account());
      }
      case 'PUT /account/photo':
        changePhoto(PHOTO_URL);
        return json(route, 200, account());
      case 'DELETE /account/photo':
        changePhoto(null);
        return json(route, 200, account());
      case 'POST /account/photo/undo':
        if (state.previousAvatarUrl === undefined) {
          return problem(route, 400, 'nothing_to_undo', 'There is nothing to undo');
        }
        state.avatarUrl = state.previousAvatarUrl;
        state.previousAvatarUrl = undefined;
        return json(route, 200, account());
      case 'POST /account/password':
        if (body.currentPassword !== state.password) {
          return problem(route, 400, 'current_password_invalid', 'Current password is wrong');
        }
        if (body.newPassword === state.password) {
          return problem(route, 400, 'password_unchanged', 'That is your current password');
        }
        state.password = body.newPassword ?? state.password;
        state.passwordChangedAt = new Date().toISOString();
        return json(route, 200, {
          passwordUpdated: true,
          passwordChangedAt: state.passwordChangedAt,
          otherDevicesSignedOut: 2,
        });
      // Delete my account (identity: modules/account-deletion/account-deletion.service.ts).
      case 'POST /account/deletion/code': {
        if (state.deletionScheduledFor) {
          return problem(route, 409, 'deletion_already_scheduled', 'Already set to be deleted');
        }
        const waitMs = (state.deletionCode?.sentAt ?? 0) + RESEND_WAIT_MS - Date.now();
        if (waitMs > 0) {
          return problem(route, 429, 'resend_too_soon', 'Please wait before asking again', {
            retryAfterSeconds: Math.ceil(waitMs / 1000),
          });
        }
        state.deletionCode = { sentAt: Date.now(), attempts: 0 };
        return json(route, 202, {
          sentTo: 't•••@example.com',
          expiresAt: inFuture(10 * 60_000),
          resendAvailableAt: inFuture(RESEND_WAIT_MS),
        });
      }
      case 'DELETE /account':
        if (!state.deletionCode) {
          return problem(route, 404, 'no_pending_deletion', 'Ask for a code first');
        }
        if (state.deletionCode.attempts >= CODE_ATTEMPTS) {
          return problem(route, 429, 'too_many_attempts', 'Too many wrong codes');
        }
        if (body.code !== VALID_CODE) {
          state.deletionCode.attempts += 1;
          return problem(route, 400, 'code_invalid', 'That code is invalid or has expired', {
            attemptsRemaining: CODE_ATTEMPTS - state.deletionCode.attempts,
          });
        }
        state.deletionCode = null;
        state.deletionScheduledFor = inFuture(30 * 24 * 60 * 60_000);
        state.isSignedIn = false;
        return json(route, 200, { scheduled: true, scheduledFor: state.deletionScheduledFor });
      case 'POST /account/deletion/cancel':
        state.deletionScheduledFor = null;
        return json(route, 200, { kept: true });
      case 'GET /account/notification-preferences':
        return json(route, 200, state.preferences);
      case 'PUT /account/notification-preferences': {
        const update = request.postDataJSON() as Partial<Preferences>;
        const channels = { ...state.preferences.channels, ...update.channels };
        if (state.preferences.required.some((topic) => channels[topic]?.email === false)) {
          return problem(route, 400, 'validation_failed', 'Required topics keep email on');
        }
        const next = {
          ...state.preferences,
          channels,
          quietHours: { ...state.preferences.quietHours, ...update.quietHours },
        };
        const { isDefault: _ignored, ...defaults } = defaultPreferences();
        const { isDefault: _current, ...current } = next;
        state.preferences = {
          ...next,
          isDefault: JSON.stringify(current) === JSON.stringify(defaults),
        };
        return json(route, 200, state.preferences);
      }
      case 'DELETE /account/notification-preferences':
        state.preferences = defaultPreferences();
        return json(route, 200, state.preferences);
    }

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
        if (body.password !== state.password) {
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
        return json(route, 200, account());
      case '/auth/logout':
        state.isSignedIn = false;
        return route.fulfill({ status: 204, headers: CORS_HEADERS });
      default:
        return problem(route, 404, 'route_not_found', 'No such endpoint');
    }
  });
}
