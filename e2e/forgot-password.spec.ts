import { expect, test } from '@playwright/test';

import { mockIdentityApi } from './support/mock-identity-api';

// The identity API is stood in for by mockIdentityApi (documented shapes and error codes).
test.beforeEach(async ({ page }) => {
  await mockIdentityApi(page);
});

test('a member asks for a reset link from log in and is told to check their inbox', async ({
  page,
}) => {
  await page.goto('/login');
  await page.getByRole('link', { name: 'Forgot password?' }).click();

  await expect(page).toHaveURL('/forgot-password');
  await expect(page).toHaveTitle('Reset your password | Reclaim Your Health');
  await expect(page.getByRole('contentinfo')).toContainText('Reset password');

  await page.getByRole('button', { name: 'Email me a reset link' }).click();
  await expect(page.getByText('Enter your email address.')).toBeVisible();

  // Any email gets the same answer, so this can't be used to find out who has an account.
  await page.getByLabel('Email address').fill('someone@example.com');
  await page.getByRole('button', { name: 'Email me a reset link' }).click();

  await expect(page).toHaveURL('/forgot-password/sent');
  await expect(page.getByRole('heading', { level: 1, name: 'Check your inbox' })).toBeVisible();
  await expect(
    page.getByText("If an account uses this email, we've sent a reset link to:"),
  ).toBeVisible();
  await expect(page.getByText('someone@example.com', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Resend link' })).toBeDisabled();
  await expect(page.getByText(/resend in 0:\d\d\./)).toBeVisible();

  await page.getByRole('link', { name: 'Back to log in' }).click();
  await expect(page).toHaveURL('/login');
});

test('opening the reset-link-sent page directly goes back to the form', async ({ page }) => {
  await page.goto('/forgot-password/sent');

  await expect(page).toHaveURL('/forgot-password');
  await expect(page.getByRole('heading', { level: 1, name: 'Reset your password' })).toBeVisible();
});
