import type { Page, Route } from '@playwright/test';

import { TEST_QUESTIONS } from '../../src/features/assessment/test-data';
import { makeProgramAnswer } from '../../src/features/enrollment/test-data';
import { SIGNED_IN_HINT_KEY } from '../../src/lib/auth/token-store';
import { TEST_ACCOUNT } from '../../src/test/account';
import { CORS_HEADERS } from './mock-identity-api';

// A guest's assessment and booking against a faked API. Every shape follows
// references/api-reference.md (the section is named next to each one); where the doc only
// sketches a shape, the backend source was checked (staging's test payment page).

const APP_ORIGIN = 'http://localhost:3100';
const ASSESSMENT_ID = '7b0f0c8e-1d2a-4c3b-9e4f-5a6b7c8d9e01';
const BOOKING_ID = '11111111-1111-4111-8111-111111111111';
const ORDER_ID = '22222222-2222-4222-8222-222222222222';
const PAYMENT_REFERENCE = 'PAY-E2E1';
const FIT_PRICE = 14_900;
const BOOKING_TOKEN = 'guest-booking-token';
const ORDER_TOKEN = 'guest-order-token';
const ACCESS_TOKEN = 'access-token-1';

/** The payment page of the booking a signed-in member already holds (`isMember`). */
export const MEMBER_PAYMENT_PATH = `/book/payment?booking=${BOOKING_ID}`;

export const STRIPE_SECRET = 'cs_test_e2e_secret_e2e';

/** The part of Stripe.js the app uses: createEmbeddedCheckoutPage (@stripe/stripe-js 10). */
const STRIPE_STUB = `
window.Stripe = Object.assign(function (key) {
  return {
    elements() {}, createToken() {}, createPaymentMethod() {}, confirmCardPayment() {},
    _registerWrapper() {}, registerAppInfo() {},
    async createEmbeddedCheckoutPage({ clientSecret }) {
      let box;
      return {
        mount(target) {
          box = typeof target === 'string' ? document.querySelector(target) : target;
          const button = document.createElement('button');
          button.textContent = 'Pay with Stripe ' + key + ' ' + clientSecret;
          button.onclick = async () => {
            await fetch('/v1/dev/stripe-paid', { method: 'POST' });
            location.href = '/checkout/complete?order=${ORDER_ID}';
          };
          box.append(button);
        },
        unmount() { if (box) box.replaceChildren(); },
        destroy() { if (box) box.replaceChildren(); },
      };
    },
  };
}, { version: 'endive' });`;

type State = {
  bookingStatus: 'held' | 'confirmed';
  startsAt: string | null;
  slotLabel: string;
  details: { fullName: string | null; email: string | null; phone: string | null };
  isPaid: boolean;
};

/** Payments → GET /v1/products: the five ways to start, priced in USD. */
const PRODUCTS = {
  currencies: ['USD'],
  products: [
    ['fit-consultation', 'consultation', 'Metabolic Reset Fit Consultation', FIT_PRICE],
    ['strategy-consultation', 'consultation', 'Weight & Metabolic Strategy Consultation', 39_700],
    ['12-week-reset', 'program', '12-Week Metabolic Reset', 149_700],
    ['complete-course', 'video', 'Complete Course', 29_700],
    ['metabolism-masterclass', 'video', 'Metabolism Masterclass', 9_700],
  ].map(([slug, kind, name, unitAmount]) => ({
    id: `id-${slug}`,
    slug,
    kind,
    refId: slug,
    name,
    description: '',
    active: true,
    creditFor: slug === 'fit-consultation' ? ['12-week-reset'] : [],
    prices: [
      {
        currency: 'USD',
        unitAmount,
        maxInstallments: slug === '12-week-reset' ? 3 : 1,
        installmentAmount: slug === '12-week-reset' ? 54_900 : null,
        plans: [{ installments: 1, amount: unitAmount, total: unitAmount }],
      },
    ],
  })),
};

/** Booking a consultation → GET /v1/consultations/types. */
const TYPES = {
  acceptingBookings: true,
  types: [
    {
      key: 'fit',
      name: 'Metabolic Reset Fit Consultation',
      shortName: 'Fit Consultation',
      minutes: 30,
      productSlug: 'fit-consultation',
      description: 'A short call to check whether the 12-week Reset fits you.',
      weekdays: null,
    },
    {
      key: 'strategy',
      name: 'Weight & Metabolic Strategy Consultation',
      shortName: 'Strategy Consultation',
      minutes: 75,
      productSlug: 'strategy-consultation',
      description: 'A full one-to-one review with a written plan.',
      weekdays: [2, 4],
    },
  ],
};

/** The 12-week program → GET /v1/coaching/program (the cohort view from the coaching service). */
const PROGRAM = makeProgramAnswer({ otherCohorts: [] });

const addDays = (date: string, days: number) =>
  new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);

/**
 * Booking a consultation → GET /v1/consultations/availability: 7 days from `from`, the times
 * between 1 and 3 PM UTC.
 */
function availability(url: URL) {
  const from = url.searchParams.get('from') ?? new Date().toISOString().slice(0, 10);
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = addDays(from, index);
    const slots = [14, 15].map((hour) => ({
      startsAt: `${date}T${hour}:00:00.000Z`,
      endsAt: `${date}T${hour}:30:00.000Z`,
      label: hour === 14 ? '9:00 AM' : '10:00 AM',
      period: 'morning',
      available: true,
    }));
    const weekday = new Date(`${date}T12:00:00Z`).toUTCString().slice(0, 3);
    return { date, weekday, open: slots.length, closed: false, slots };
  });
  return {
    visitType: { key: 'fit', name: 'Metabolic Reset Fit Consultation', minutes: 30 },
    clinician: { id: 'clin-1', name: 'Dr. Dieter', title: 'Lead physician' },
    timeZone: url.searchParams.get('timeZone') ?? 'America/New_York',
    zoneLabel: 'ET',
    from,
    to: addDays(from, 6),
    nextAvailable: days[0]?.slots[0]?.startsAt ?? null,
    acceptingBookings: true,
    bookable: true,
    days,
  };
}

/** Booking a consultation → the booking (POST /v1/bookings, GET, PUT …/details). */
function booking(state: State) {
  const isHeld = state.bookingStatus === 'held';
  const detailsComplete = Boolean(
    state.details.fullName && state.details.email && state.details.phone,
  );
  const startsAt = state.startsAt ?? '2026-12-14T14:00:00.000Z';
  return {
    id: BOOKING_ID,
    reference: 'BK-E2E123',
    status: state.bookingStatus,
    visitType: {
      key: 'fit',
      name: 'Metabolic Reset Fit Consultation',
      shortName: 'Fit Consultation',
      minutes: 30,
    },
    clinician: { name: 'Dr. Dieter', title: 'Lead physician' },
    startsAt,
    endsAt: new Date(Date.parse(startsAt) + 30 * 60_000).toISOString(),
    timeZone: 'America/New_York',
    // "Sat, Dec 5", in the booking's zone, as the API labels it.
    local: {
      date: new Date(startsAt).toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        timeZone: 'America/New_York',
      }),
      time: state.slotLabel,
      zone: 'ET',
    },
    hold: isHeld
      ? { expiresAt: new Date(Date.now() + 600_000).toISOString(), secondsLeft: 600 }
      : null,
    details: state.details,
    detailsComplete,
    checkout:
      isHeld && detailsComplete
        ? {
            productSlug: 'fit-consultation',
            metadata: {
              bookingId: BOOKING_ID,
              visitType: 'fit',
              startsAt,
              durationMinutes: '30',
              timeZone: 'America/New_York',
              clinician: 'Dr. Dieter',
            },
            guest: state.details,
          }
        : null,
    orderId: state.isPaid ? ORDER_ID : null,
  };
}

/** Payments → the order (POST /v1/checkout, GET /v1/orders/:id, POST …/sync). */
function order(state: State, apiOrigin: string) {
  return {
    id: ORDER_ID,
    reference: 'ORD-E2E12345',
    status: state.isPaid ? 'paid' : 'pending_payment',
    currency: 'USD',
    country: 'US',
    subtotal: FIT_PRICE,
    creditApplied: 0,
    total: FIT_PRICE,
    amountPaid: state.isPaid ? FIT_PRICE : 0,
    amountRefunded: 0,
    amountDue: state.isPaid ? 0 : FIT_PRICE,
    paymentPlan: 'full',
    installmentCount: 1,
    lines: [
      {
        id: 'line-1',
        productId: 'id-fit-consultation',
        kind: 'consultation',
        refId: 'fit',
        name: 'Metabolic Reset Fit Consultation',
        unitAmount: FIT_PRICE,
        quantity: 1,
        total: FIT_PRICE,
        metadata: { bookingId: BOOKING_ID },
      },
    ],
    installments: [],
    nextInstallment: null,
    pendingPayment: state.isPaid
      ? null
      : {
          id: 'pay-1',
          provider: 'fake',
          mode: 'redirect',
          checkoutUrl: `${apiOrigin}/v1/dev/checkout/${PAYMENT_REFERENCE}`,
          clientSecret: null,
          expiresAt: new Date(Date.now() + 1_800_000).toISOString(),
        },
    payments: state.isPaid
      ? [
          {
            id: 'pay-1',
            installmentNumber: 1,
            amount: FIT_PRICE,
            receiptNumber: 'RYH-2026-000099',
            paidAt: new Date().toISOString(),
          },
        ]
      : [],
    refunds: [],
    confirmedAt: state.isPaid ? new Date().toISOString() : null,
    paidAt: state.isPaid ? new Date().toISOString() : null,
    cancelledAt: null,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Fakes everything a guest's assessment and Fit Consultation booking need. `isMember`: signed in
 * (known by the refresh cookie after every page load), with a time held and details filled in.
 */
export async function mockCheckoutApi(
  page: Page,
  {
    provider = 'fake',
    isMember = false,
  }: { provider?: 'fake' | 'stripe'; isMember?: boolean } = {},
) {
  const isStripe = provider === 'stripe';
  // A member signed in on this browser before (the app's flag; the cookie itself is faked below).
  if (isMember) {
    await page.addInitScript((key) => localStorage.setItem(key, '1'), SIGNED_IN_HINT_KEY);
  }
  const state: State = {
    bookingStatus: 'held',
    startsAt: null,
    slotLabel: '9:00 AM',
    details: isMember
      ? { fullName: 'Jane Test', email: 'test@example.com', phone: '+15550142290' }
      : { fullName: null, email: null, phone: null },
    isPaid: false,
  };

  function json(route: Route, status: number, body: unknown) {
    return route.fulfill({
      status,
      headers: { ...CORS_HEADERS, 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
  }

  // Plays js.stripe.com: a card form that pays, then goes where the API told Stripe to return.
  // A path under /v1, so the mock below marks the order paid.
  await page.route('https://js.stripe.com/**', (route) =>
    route.fulfill({ contentType: 'text/javascript', body: STRIPE_STUB }),
  );

  await page.route('**/v1/**', async (route) => {
    const request = route.request();
    if (request.method() === 'OPTIONS')
      return route.fulfill({ status: 204, headers: CORS_HEADERS });
    const url = new URL(request.url());
    const path = url.pathname.replace(/^\/v1/, '');
    const method = request.method();
    const body = (request.postData() ? request.postDataJSON() : {}) as Record<string, unknown>;

    // Staging's test checkout page (commerce: modules/dev/fake-checkout.routes.ts): Pay marks the
    // payment paid and sends the browser back to the app.
    if (path === `/dev/checkout/${PAYMENT_REFERENCE}`) {
      return route.fulfill({
        status: 200,
        headers: { 'content-type': 'text/html' },
        body: `<!DOCTYPE html><title>Test checkout</title><h2>Test checkout</h2>
<form method="post" action="${PAYMENT_REFERENCE}/pay"><button>Pay $149.00</button></form>`,
      });
    }
    if (path === '/dev/stripe-paid') {
      state.isPaid = true;
      state.bookingStatus = 'confirmed';
      return json(route, 200, {});
    }
    if (path === `/dev/checkout/${PAYMENT_REFERENCE}/pay`) {
      state.isPaid = true;
      state.bookingStatus = 'confirmed';
      return route.fulfill({
        status: 303,
        headers: { location: `${APP_ORIGIN}/checkout/complete?order=${ORDER_ID}` },
      });
    }

    // Bookings and orders open only for their owner; anyone else gets a 404, as if they weren't
    // there (booking.service.ts → load; Payments → GET /v1/orders/:id).
    const headers = request.headers();
    const isOwner = (guestHeader: string, guestToken: string) =>
      isMember
        ? headers.authorization === `Bearer ${ACCESS_TOKEN}`
        : headers[guestHeader] === guestToken;
    if (path.startsWith('/bookings/') && !isOwner('x-booking-token', BOOKING_TOKEN)) {
      return json(route, 404, { status: 404, code: 'booking_not_found' });
    }
    if (path.startsWith('/orders/') && !isOwner('x-order-token', ORDER_TOKEN)) {
      return json(route, 404, { status: 404, code: 'order_not_found' });
    }

    switch (`${method} ${path}`) {
      // A guest has no session to restore (POST /v1/auth/refresh → 401 session_expired).
      case 'POST /auth/refresh':
        return isMember
          ? json(route, 200, {
              accessToken: ACCESS_TOKEN,
              accessTokenExpiresAt: new Date(Date.now() + 900_000).toISOString(),
            })
          : json(route, 401, { status: 401, code: 'session_expired' });
      case 'GET /account/me':
        return json(route, 200, TEST_ACCOUNT);
      // Health assessment → GET /v1/assessment/questions (the unit tests' fixture, same shape).
      case 'GET /assessment/questions':
        return json(route, 200, TEST_QUESTIONS);
      // Health assessment → POST /v1/assessments → 201.
      case 'POST /assessments':
        return json(route, 201, {
          assessment: {
            id: ASSESSMENT_ID,
            reference: 'RYH-A-1BEE56',
            status: 'draft',
            progress: { answered: 0, skipped: 0, total: 6, nextQuestion: 'main_goal' },
            answers: [],
            derived: {},
            hasProfile: false,
            claimed: false,
          },
          guestToken: 'guest-assessment-token-0000000000000000000',
        });
      case `GET /assessments/${ASSESSMENT_ID}`:
        return json(route, 200, {
          id: ASSESSMENT_ID,
          reference: 'RYH-A-1BEE56',
          status: 'draft',
          progress: { answered: 0, skipped: 0, total: 6, nextQuestion: 'main_goal' },
          answers: [],
          derived: {},
          hasProfile: false,
          claimed: false,
        });
      // Health assessment → PUT /v1/assessments/:id/answers/:key → 200.
      case `PUT /assessments/${ASSESSMENT_ID}/answers/main_goal`:
        return json(route, 200, {
          questionKey: 'main_goal',
          skipped: false,
          value: body.value,
          derived: {},
          progress: { answered: 1, skipped: 0, total: 6, nextQuestion: 'body' },
        });
      case 'GET /consultations/types':
        return json(route, 200, TYPES);
      case 'GET /products':
        return json(route, 200, PRODUCTS);
      case 'GET /coaching/program':
        return json(route, 200, PROGRAM);
      case 'GET /consultations/availability':
        return json(route, 200, availability(url));
      // Booking a consultation → POST /v1/bookings → 201, with the guest's booking token.
      case 'POST /bookings': {
        state.startsAt = String(body.startsAt);
        state.slotLabel = state.startsAt.includes('T15:') ? '10:00 AM' : '9:00 AM';
        return json(route, 201, { booking: booking(state), guestToken: BOOKING_TOKEN });
      }
      case `GET /bookings/${BOOKING_ID}`:
        return json(route, 200, booking(state));
      // Booking a consultation → PUT /v1/bookings/:id/details: the booking, now with `checkout`.
      case `PUT /bookings/${BOOKING_ID}/details`: {
        const { fullName, email, phone } = body as State['details'];
        state.details = { fullName, email, phone };
        return json(route, 200, booking(state));
      }
      // Payments → GET /v1/checkout/quote.
      case 'GET /checkout/quote':
        return json(route, 200, {
          currency: 'USD',
          country: url.searchParams.get('country') ?? 'US',
          provider,
          checkoutMode: isStripe ? 'embedded' : 'redirect',
          items: [
            {
              productId: 'id-fit-consultation',
              slug: 'fit-consultation',
              name: 'Metabolic Reset Fit Consultation',
              unitAmount: FIT_PRICE,
            },
          ],
          installments: 1,
          subtotal: FIT_PRICE,
          credit: { available: 0, applied: 0 },
          total: FIT_PRICE,
          dueToday: FIT_PRICE,
          schedule: [{ number: 1, amount: FIT_PRICE }],
        });
      // Payments → POST /v1/checkout → 201: a redirect payment to the test checkout page.
      case 'POST /checkout':
        return json(route, 201, {
          order: order(state, url.origin),
          payment: {
            id: 'pay-1',
            provider,
            amount: FIT_PRICE,
            currency: 'USD',
            ...(isStripe
              ? {
                  mode: 'embedded',
                  checkoutUrl: null,
                  clientSecret: STRIPE_SECRET,
                  publishableKey: 'pk_test_e2e',
                }
              : {
                  mode: 'redirect',
                  checkoutUrl: `${url.origin}/v1/dev/checkout/${PAYMENT_REFERENCE}`,
                  clientSecret: null,
                  publishableKey: null,
                }),
            expiresAt: new Date(Date.now() + 1_800_000).toISOString(),
          },
          credit: null,
          ...(!isMember && { guestToken: ORDER_TOKEN }),
        });
      // Payments → GET /v1/orders/:id and POST /v1/orders/:id/sync: the order.
      case `GET /orders/${ORDER_ID}`:
      case `POST /orders/${ORDER_ID}/sync`:
        return json(route, 200, order(state, url.origin));
      default:
        return json(route, 404, {
          status: 404,
          code: 'route_not_found',
          detail: 'No such endpoint',
        });
    }
  });
}
