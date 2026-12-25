import { expect, test, type Page, type Route } from '@playwright/test';

import { CORS_HEADERS } from './support/mock-identity-api';

// The pages the newsletter's emails link to, against a faked API whose answers follow
// references/api-reference.md → Newsletter (ryh-api NewsletterService.confirm / unsubscribe).

const TOKEN = 'f3b1c2d4e5a6b7c8d9e0';
const EMAIL = 'test@example.com';

type Answer = { status: number; body: unknown };

/** Answers POST /v1/newsletter/<action> with `answer`, and records what was sent. */
async function fakeNewsletter(page: Page, action: 'confirm' | 'unsubscribe', answer: Answer) {
  const sent: unknown[] = [];
  await page.route(`**/v1/newsletter/${action}`, async (route: Route) => {
    const request = route.request();
    if (request.method() === 'OPTIONS') {
      return route.fulfill({ status: 204, headers: CORS_HEADERS });
    }
    sent.push(request.postDataJSON());
    return route.fulfill({
      status: answer.status,
      headers: { ...CORS_HEADERS, 'content-type': 'application/json' },
      body: JSON.stringify(answer.body),
    });
  });
  return sent;
}

test('confirming waits for the button, then says the Sunday read is on its way', async ({
  page,
}) => {
  const sent = await fakeNewsletter(page, 'confirm', {
    status: 200,
    body: { status: 'subscribed', email: EMAIL },
  });
  await page.goto(`/newsletter/confirm?token=${TOKEN}`);

  await expect(page).toHaveTitle('Confirm your subscription | Reclaim Your Health');
  await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute('content', /noindex/);
  // Opening the link (as a mail scanner does) changes nothing.
  expect(sent).toHaveLength(0);

  await page.getByRole('button', { name: 'Confirm my subscription' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'You’re subscribed' })).toBeVisible();
  await expect(page.getByText(`The Sunday read will go to ${EMAIL} every Sunday.`)).toBeVisible();
  expect(sent).toEqual([{ token: TOKEN }]);

  await page.getByRole('link', { name: 'Read the journal' }).click();
  await expect(page).toHaveURL(/\/blog$/);
});

test('unsubscribing says so, and a link the API doesn’t know is not valid', async ({ page }) => {
  await fakeNewsletter(page, 'unsubscribe', {
    status: 200,
    body: { status: 'unsubscribed', email: EMAIL },
  });
  await page.goto(`/newsletter/unsubscribe?token=${TOKEN}`);
  await page.getByRole('button', { name: 'Unsubscribe' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'You’re unsubscribed' })).toBeVisible();

  await page.unrouteAll({ behavior: 'ignoreErrors' });
  await fakeNewsletter(page, 'unsubscribe', {
    status: 404,
    body: { status: 404, code: 'newsletter_link_invalid', title: 'This link is not valid' },
  });
  await page.goto(`/newsletter/unsubscribe?token=${TOKEN}`);
  await page.getByRole('button', { name: 'Unsubscribe' }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'This link isn’t valid' }),
  ).toBeVisible();
});

test('a link without its token is not valid, without asking the API', async ({ page }) => {
  const sent = await fakeNewsletter(page, 'confirm', { status: 500, body: {} });
  await page.goto('/newsletter/confirm');

  await expect(
    page.getByRole('heading', { level: 1, name: 'This link isn’t valid' }),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'Confirm my subscription' })).toHaveCount(0);
  expect(sent).toHaveLength(0);
});

test('too many tries asks to wait, and keeps the button', async ({ page }) => {
  await fakeNewsletter(page, 'confirm', {
    status: 429,
    body: { status: 429, code: 'rate_limited', title: 'Too many requests' },
  });
  await page.goto(`/newsletter/confirm?token=${TOKEN}`);
  await page.getByRole('button', { name: 'Confirm my subscription' }).click();

  await expect(
    page
      .getByRole('alert')
      .filter({ hasText: 'Too many tries. Please wait a minute and try again.' }),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'Confirm my subscription' })).toBeEnabled();
});
