import { expect, test, type Page } from '@playwright/test';

import { makeOrder } from '../src/features/checkout/test-data';
import { NEW_MEMBER } from '../src/features/portal/test-data';
import { logIn } from './support/log-in';
import { CORS_HEADERS, mockIdentityApi, mockImageOptimizer } from './support/mock-identity-api';
import { mockPortalApi } from './support/mock-portal-api';

// Coming back from Stripe (its return page, e.g. after a bank check) is a full page load: the
// access token in memory is gone. The return page must restore the member's session (or send the
// guest's X-Order-Token) before it asks for the order, and ask Stripe (`/sync`) before polling.
// Without that the API answers 404 and the page says "We couldn't find your payment"
// (references/api-reference.md → Payments).

type Seen = { method: string; path: string; auth?: string; orderToken?: string };

/** Answers the order as paid, and notes what each request carried. */
async function watchOrder(page: Page) {
  const seen: Seen[] = [];
  await page.route('**/v1/orders/ord-1**', async (route) => {
    const request = route.request();
    if (request.method() === 'OPTIONS')
      return route.fulfill({ status: 204, headers: CORS_HEADERS });
    const headers = await request.allHeaders();
    seen.push({
      method: request.method(),
      path: new URL(request.url()).pathname,
      auth: headers.authorization,
      orderToken: headers['x-order-token'],
    });
    return route.fulfill({
      status: 200,
      headers: { ...CORS_HEADERS, 'content-type': 'application/json' },
      body: JSON.stringify(makeOrder({ id: 'ord-1', status: 'paid' })),
    });
  });
  return seen;
}

test('a member back from paying is known before the order is asked for', async ({ page }) => {
  await mockIdentityApi(page);
  await mockImageOptimizer(page);
  await mockPortalApi(page, NEW_MEMBER);
  const seen = await watchOrder(page);
  await page.goto('/login');
  await logIn(page);
  await expect(page).toHaveURL('/home');

  await page.goto('/checkout/complete?order=ord-1');

  await expect.poll(() => seen.length).toBeGreaterThan(0);
  expect(seen[0]).toMatchObject({
    method: 'POST',
    path: '/v1/orders/ord-1/sync',
    auth: expect.stringMatching(/^Bearer /),
  });
  await expect(page.getByText("We couldn't find your payment")).toHaveCount(0);
});

test("a guest back from paying sends the order's token", async ({ page }) => {
  await mockIdentityApi(page);
  await mockImageOptimizer(page);
  const seen = await watchOrder(page);
  // What checkout saved for this tab before Stripe's form (guest-tokens.ts).
  await page.goto('/');
  await page.evaluate(() =>
    sessionStorage.setItem('ryh.checkout', JSON.stringify({ orderToken: 'guest-order-token' })),
  );

  await page.goto('/checkout/complete?order=ord-1');

  await expect.poll(() => seen.length).toBeGreaterThan(0);
  expect(seen[0]).toMatchObject({
    method: 'POST',
    path: '/v1/orders/ord-1/sync',
    orderToken: 'guest-order-token',
  });
});
