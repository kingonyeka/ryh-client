import { expect, test, type Page } from '@playwright/test';

import { MEMBER_PAYMENT_PATH, mockCheckoutApi, STRIPE_SECRET } from './support/mock-checkout-api';

// A guest books and pays for a Fit Consultation, from the header to "You're booked", against a
// faked API whose shapes follow references/api-reference.md → Booking a consultation and
// Payments; the payment goes through staging's test checkout page, as it does there.

/** From the header to "Pay securely", with a time held and details filled in. */
async function bookUntilPayment(page: Page) {
  await page.goto('/');

  // Header → Choose (S1): the Fit Consultation is picked first.
  await page.getByRole('link', { name: 'Book a Consultation' }).first().click();
  await expect(page).toHaveURL(/\/book(\?|$)/);
  await page
    .getByRole('link', { name: /^Continue/ })
    .first()
    .click();

  // Pick a time (11): a time is held for 10 minutes.
  await expect(page).toHaveURL(/\/book\/time\?type=fit/);
  const hold = page.waitForRequest(
    (request) => request.method() === 'POST' && request.url().endsWith('/v1/bookings'),
  );
  await page
    .getByRole('button', { name: /^9:00 AM/ })
    .first()
    .click();
  expect((await hold).postDataJSON()).toMatchObject({ visitType: 'fit' });
  await expect(page.getByText(/left$/)).toBeVisible();
  await page.getByRole('link', { name: /^Continue/ }).click();

  // Your details (12).
  await expect(page).toHaveURL(/\/book\/details\?booking=/);
  await page.getByRole('textbox', { name: 'Full name' }).fill('Jane Test');
  await page.getByRole('textbox', { name: 'Email' }).fill('test@example.com');
  await page.getByRole('textbox', { name: 'Mobile phone' }).fill('+1 (555) 014-2290');
  const details = page.waitForRequest(
    (request) => request.method() === 'PUT' && request.url().endsWith('/details'),
  );
  await page.getByRole('button', { name: /^Continue to payment/ }).click();
  // The API wants E.164 (references/api-reference.md → PUT /v1/bookings/:id/details).
  expect((await details).postDataJSON()).toEqual({
    fullName: 'Jane Test',
    email: 'test@example.com',
    phone: '+15550142290',
  });

  await expect(page).toHaveURL(/\/book\/payment\?booking=/);
}

test('a guest books a Fit Consultation and pays for it', async ({ page }) => {
  test.slow();
  await mockCheckoutApi(page);
  await bookUntilPayment(page);

  // Pay securely (13) → the test checkout page → back to the app.
  const checkout = page.waitForRequest(
    (request) => request.method() === 'POST' && request.url().endsWith('/v1/checkout'),
  );
  await page.getByRole('button', { name: /^Pay \$149/ }).click();
  const checkoutRequest = await checkout;
  expect(checkoutRequest.headers()['idempotency-key']).toBeTruthy();
  expect(checkoutRequest.postDataJSON()).toMatchObject({
    country: 'US',
    items: [{ productId: 'id-fit-consultation' }],
    guest: { fullName: 'Jane Test', email: 'test@example.com', phone: '+15550142290' },
  });
  await expect(page.getByRole('heading', { name: 'Test checkout' })).toBeVisible();
  await page.getByRole('button', { name: 'Pay $149.00' }).click();

  // Processing (13b) → You're booked (14).
  await expect(page).toHaveURL(/\/book\/confirmed\?booking=/, { timeout: 15_000 });
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    "You're booked.Check your email.",
  );
  await expect(page.getByText('Payment received · $149')).toBeVisible();
  await expect(page.getByText('t•••@example.com')).toBeVisible();
});

test("a guest pays with Stripe's card form on our page", async ({ page }) => {
  test.slow();
  await mockCheckoutApi(page, { provider: 'stripe' });
  await bookUntilPayment(page);

  await expect(page.getByText('Processed by Stripe · encrypted end to end')).toBeVisible();
  await page.getByRole('button', { name: /^Pay \$149/ }).click();

  // Stripe gets the key and the secret the API gave for this payment.
  const cardForm = page.getByRole('button', {
    name: `Pay with Stripe pk_test_e2e ${STRIPE_SECRET}`,
  });
  await expect(cardForm).toHaveCount(1);
  await expect(page).toHaveURL(/\/book\/payment\?booking=/);
  await cardForm.click();

  await expect(page).toHaveURL(/\/book\/confirmed\?booking=/, { timeout: 15_000 });
  await expect(page.getByText('Payment received · $149')).toBeVisible();
});

test('a blocked card form says so, and works once it is let through', async ({ page }) => {
  test.slow();
  await mockCheckoutApi(page, { provider: 'stripe' });
  let isBlocked = true;
  await page.route('https://js.stripe.com/**', (route) =>
    isBlocked ? route.abort('blockedbyclient') : route.fallback(),
  );
  await bookUntilPayment(page);
  await page.getByRole('button', { name: /^Pay \$149/ }).click();

  await expect(page.getByText("The card form didn't load")).toBeVisible();
  isBlocked = false;
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByRole('button', { name: /^Pay with Stripe/ })).toBeVisible();
});

// Every page load forgets the access token. The booking and the order must wait for the session to
// be restored, or the API answers "not found" to a member who may have just paid.
test('a member can reload the payment page, pay and come back', async ({ page }) => {
  test.slow();
  await mockCheckoutApi(page, { isMember: true });
  await page.goto(MEMBER_PAYMENT_PATH);
  await expect(page.getByRole('button', { name: /^Pay \$149/ })).toBeEnabled();

  await page.reload();
  await page.getByRole('button', { name: /^Pay \$149/ }).click();

  await expect(page.getByRole('heading', { name: 'Test checkout' })).toBeVisible();
  await page.getByRole('button', { name: 'Pay $149.00' }).click();

  await expect(page).toHaveURL(/\/book\/confirmed\?booking=/);
  await expect(page.getByRole('heading', { name: "You're booked." })).toBeVisible();
  await expect(page.getByText("We couldn't find your payment")).toHaveCount(0);
});

test("a stranger's link to a booking says it can't be found", async ({ page }) => {
  await mockCheckoutApi(page);
  await page.goto(MEMBER_PAYMENT_PATH);

  await expect(page.getByText("We couldn't find this booking")).toBeVisible();
  await expect(page.getByRole('link', { name: 'log in' })).toHaveAttribute(
    'href',
    `/login?next=${encodeURIComponent(MEMBER_PAYMENT_PATH)}`,
  );
});
