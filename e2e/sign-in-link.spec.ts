import { expect, test } from '@playwright/test';

import { mockIdentityApi, SIGN_IN_LINK_TOKEN } from './support/mock-identity-api';

// The identity API is stood in for by mockIdentityApi (documented shapes and error codes).
test.beforeEach(async ({ page }) => {
  await mockIdentityApi(page);
});

test('the emailed link signs the member in and opens home with a welcome', async ({ page }) => {
  await page.goto(`/auth/sign-in-link?token=${SIGN_IN_LINK_TOKEN}`);

  await expect(page).toHaveURL('/home');
  await expect(page.getByRole('heading', { level: 1, name: 'Welcome, Jane' })).toBeVisible();
  await expect(page.getByRole('status').filter({ hasText: 'Welcome back, Jane' })).toBeVisible();
});

test('a used link offers a new one, which goes to "Check your inbox"', async ({ page }) => {
  await page.goto(`/auth/sign-in-link?token=${SIGN_IN_LINK_TOKEN}`);
  await expect(page).toHaveURL('/home');

  await page.goto(`/auth/sign-in-link?token=${SIGN_IN_LINK_TOKEN}`);

  await expect(page).toHaveTitle('Signing you in | Reclaim Your Health');
  await expect(
    page.getByRole('heading', { level: 1, name: 'This sign-in link has expired' }),
  ).toBeVisible();
  await expect(page.getByRole('contentinfo')).toContainText('Member log in');

  await page.getByLabel('Email address').fill('test@example.com');
  await page.getByRole('button', { name: 'Email me a new link' }).click();

  await expect(page).toHaveURL('/login/link-sent');
  await expect(page.getByRole('heading', { level: 1, name: 'Check your inbox' })).toBeVisible();
});

test('a link without a token goes back to log in from the expired page', async ({ page }) => {
  await page.goto('/auth/sign-in-link');

  await expect(
    page.getByRole('heading', { level: 1, name: 'This sign-in link has expired' }),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Back to log in' }).click();
  await expect(page).toHaveURL('/login');
});
