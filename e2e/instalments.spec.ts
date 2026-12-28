import { expect, test, type Page } from '@playwright/test';

import type { Order } from '../src/features/checkout/schemas';
import { logIn } from './support/log-in';
import { mockStripeJs, STRIPE_SECRET } from './support/mock-checkout-api';
import { CORS_HEADERS, mockIdentityApi } from './support/mock-identity-api';

// A plan's second payment, from the "Your installment is overdue" email (comms: /orders/:id),
// against a faked API. Shapes: references/api-reference.md → Payments.

const ORDER_ID = '22222222-2222-4222-8222-222222222222';
const AMOUNT = 54_900;

function makeOrder(isPaid: boolean): Order {
  const second = {
    number: 2,
    amount: AMOUNT,
    dueAt: '2026-12-01T14:00:00.000Z',
    status: isPaid ? 'paid' : 'overdue',
    paidAt: isPaid ? '2026-12-05T14:00:00.000Z' : null,
  };
  const third = {
    number: 3,
    amount: AMOUNT,
    dueAt: '2026-12-31T14:00:00.000Z',
    status: 'pending',
    paidAt: null,
  };
  const payment = (number: number) => ({
    id: `pay-${number}`,
    amount: AMOUNT,
    installmentNumber: number,
    receiptNumber: `RYH-2026-00004${number}`,
    paidAt: '2026-11-01T14:00:00.000Z',
  });
  return {
    id: ORDER_ID,
    reference: 'ORD-C7SC8NAZ',
    status: isPaid ? 'active' : 'overdue',
    currency: 'USD',
    total: 3 * AMOUNT,
    creditApplied: 0,
    amountPaid: isPaid ? 2 * AMOUNT : AMOUNT,
    installmentCount: 3,
    lines: [
      {
        name: '12-Week Metabolic Reset',
        kind: 'program',
        unitAmount: 149_700,
        metadata: { coachingHoldId: 'hold-1', cohortId: 'co1' },
      },
    ],
    installments: [
      {
        number: 1,
        amount: AMOUNT,
        dueAt: '2026-11-01T14:00:00.000Z',
        status: 'paid',
        paidAt: '2026-11-01T14:00:00.000Z',
      },
      second,
      third,
    ],
    nextInstallment: isPaid ? third : second,
    pendingPayment: null,
    payments: isPaid ? [payment(1), payment(2)] : [payment(1)],
  };
}

async function mockPlan(page: Page) {
  let isPaid = false;
  const json = (body: unknown) => ({
    status: 200,
    headers: { ...CORS_HEADERS, 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  await page.route('**/v1/orders**', (route) =>
    route.request().method() === 'GET'
      ? route.fulfill(json({ orders: [makeOrder(isPaid)], total: 1 }))
      : route.fallback(),
  );
  await page.route(`**/v1/orders/${ORDER_ID}**`, (route) =>
    route.request().method() === 'OPTIONS'
      ? route.fallback()
      : route.fulfill(json(makeOrder(isPaid))),
  );
  await page.route(`**/v1/orders/${ORDER_ID}/**`, (route) => {
    const request = route.request();
    if (request.method() === 'OPTIONS') return route.fallback();
    if (!request.url().endsWith('/installments/2/pay')) {
      return route.fulfill(json(makeOrder(isPaid)));
    }
    expect(request.headers()['idempotency-key']).toBeTruthy();
    return route.fulfill(
      json({
        payment: {
          id: 'pay-2',
          provider: 'stripe',
          amount: AMOUNT,
          currency: 'USD',
          mode: 'embedded',
          clientSecret: STRIPE_SECRET,
          publishableKey: 'pk_test_e2e',
        },
      }),
    );
  });
  // Stripe's card form "paid" (mockStripeJs).
  await mockStripeJs(page, ORDER_ID);
  await page.route('**/v1/dev/stripe-paid', (route) => {
    if (route.request().method() === 'OPTIONS') return route.fallback();
    isPaid = true;
    return route.fulfill(json({}));
  });
}

test('the overdue email leads to the payment, through log in, and back to the order', async ({
  page,
}) => {
  await mockIdentityApi(page);
  await mockPlan(page);

  await page.goto(`/orders/${ORDER_ID}`);
  await expect(page).toHaveURL(`/login?next=${encodeURIComponent(`/orders/${ORDER_ID}`)}`);
  await logIn(page);
  await expect(page).toHaveURL(`/orders/${ORDER_ID}`);
  await expect(page.getByText('A payment is overdue')).toBeVisible();

  await page.getByRole('button', { name: 'Pay $549.00' }).click();
  await page.getByRole('button', { name: `Pay with Stripe pk_test_e2e ${STRIPE_SECRET}` }).click();

  await expect(page).toHaveURL(`/orders/${ORDER_ID}`);
  await expect(page.getByText('Payments under way')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Receipt for payment 2' })).toBeVisible();
});

test('the "place is paused" email shows what is due', async ({ page }) => {
  await mockIdentityApi(page);
  await mockPlan(page);
  await page.goto('/login');
  await logIn(page);
  await expect(page).toHaveURL('/home');

  await page.goto('/orders');

  await expect(page).toHaveURL('/profile/payments');
  const due = page.getByRole('region', { name: 'Payments due' });
  await expect(due).toContainText('Payment 2 of 3');
  await expect(
    due.getByRole('link', { name: 'Pay now for 12-Week Metabolic Reset' }),
  ).toHaveAttribute('href', `/orders/${ORDER_ID}`);
});

for (const [link, destination] of [
  ['/auth/login', '/login'],
  ['/auth/forgot-password', '/forgot-password'],
  ['/start', '/book'],
] as const) {
  test(`the email link ${link} opens ${destination}`, async ({ page }) => {
    await mockIdentityApi(page);
    await page.goto(link);
    await expect(page).toHaveURL(destination);
  });
}

// Member pages: only where the link points, without following it to the login page.
for (const [link, destination] of [
  ['/plan', '/home#today'],
  ['/weight', '/progress/weight'],
  ['/settings/security', '/profile/security'],
  ['/assessments/asm-1', '/reports/assessment'],
  ['/coaching/schedule', '/learn/coaching/schedule'],
  ['/coaching/classes/ses-3', '/learn/coaching/classes/ses-3'],
  ['/coaching/assignments/3', '/learn/coaching/assignments/3'],
] as const) {
  test(`the notification link ${link} points to ${destination}`, async ({ request }) => {
    const response = await request.get(link, { maxRedirects: 0 });
    expect(response.status()).toBe(307);
    expect(response.headers().location).toBe(destination);
  });
}
