import { expect, test } from '@playwright/test';

import { mockIdentityApi, RESET_TOKEN } from './support/mock-identity-api';

// The identity API is stood in for by mockIdentityApi (documented shapes and error codes).
test.beforeEach(async ({ page }) => {
  await mockIdentityApi(page);
});

test('a member chooses a new password from the emailed link and logs in again', async ({
  page,
}) => {
  await page.goto(`/auth/reset-password?token=${RESET_TOKEN.valid}`);

  await expect(page).toHaveTitle('Reset your password | Reclaim Your Health');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Choose a new password' }),
  ).toBeVisible();
  await expect(page.getByText('For test@example.com.', { exact: false })).toBeVisible();

  const update = page.getByRole('button', { name: 'Update password' });
  await expect(update).toBeDisabled();
  await page.getByLabel('New password', { exact: true }).fill('NewPassword12');
  await page.getByLabel('Confirm new password', { exact: true }).fill('NewPassword12');
  await expect(page.getByText('Strong password')).toBeVisible();
  await update.click();

  await expect(page.getByRole('heading', { level: 1, name: 'Password updated' })).toBeVisible();
  await expect(page.getByText('We emailed a confirmation to t•••@example.com.')).toBeVisible();

  await page.getByRole('link', { name: 'Log in' }).click();
  await expect(page).toHaveURL('/login');
  await expect(page.getByRole('status').filter({ hasText: 'Password updated' })).toBeVisible();
});

test('an expired link offers a new one, sent to the same email', async ({ page }) => {
  await page.goto(`/auth/reset-password?token=${RESET_TOKEN.expired}`);

  await expect(
    page.getByRole('heading', { level: 1, name: 'This link has expired' }),
  ).toBeVisible();
  // Filtered by text: Next.js's route announcer is also an alert.
  await expect(page.getByRole('alert').filter({ hasText: 'Reset link expired' })).toContainText(
    /Sent at .+ · expired at .+/,
  );
  await expect(page.getByLabel('Email address')).toHaveValue('test@example.com');

  await page.getByRole('button', { name: 'Send a new reset link' }).click();
  await expect(page).toHaveURL('/forgot-password/sent');
  await expect(page.getByText('test@example.com', { exact: true })).toBeVisible();
});

test('a made-up or missing link says it is not valid', async ({ page }) => {
  await page.goto('/auth/reset-password?token=made-up');
  await expect(
    page.getByRole('heading', { level: 1, name: "This reset link isn't valid" }),
  ).toBeVisible();

  await page.goto('/auth/reset-password');
  await expect(
    page.getByRole('heading', { level: 1, name: "This reset link isn't valid" }),
  ).toBeVisible();
  await expect(page.getByLabel('Email address')).toHaveValue('');
});
