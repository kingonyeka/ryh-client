import { expect, test, type Page } from '@playwright/test';

import { logIn } from './support/log-in';
import {
  mockIdentityApi,
  mockImageOptimizer,
  TEST_PNG,
  VALID_PASSWORD,
} from './support/mock-identity-api';

// Profile & settings (references/profile): each tab's main journey against the mocked identity
// API. Billing history is still fixtures (no commerce service yet).

const NEW_PASSWORD = 'Fresh2026Start';

/** Logs in, then opens a profile tab directly (a reload, so the welcome toast is out of the way). */
async function openTab(page: Page, path: string) {
  await mockIdentityApi(page);
  await mockImageOptimizer(page);
  await page.goto('/login');
  await logIn(page);
  await expect(page).toHaveURL('/home');
  await page.goto(path);
  await expect(page.getByRole('heading', { level: 1, name: 'Profile & settings' })).toBeVisible();
}

test('a member renames themselves and sees the new name everywhere', async ({ page }) => {
  await openTab(page, '/profile');

  await page.getByLabel('First name').fill('Janet');
  await page.getByRole('button', { name: 'Save changes' }).click();

  await expect(page.getByText('Your details are saved')).toBeVisible();
  await expect(page.getByRole('region', { name: 'Your profile' })).toContainText('Janet Test');
  await expect(page.getByRole('button', { name: 'Janet, account menu' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Save changes' })).toBeDisabled();
});

test('a member crops and saves a new photo, then undoes it', async ({ page }) => {
  await openTab(page, '/profile');
  const summary = page.getByRole('region', { name: 'Your profile' });
  const dialog = page.getByRole('dialog', { name: 'Update your profile photo' });

  await page.getByRole('button', { name: 'Change photo' }).click();
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();

  await page.getByRole('button', { name: 'Change photo' }).click();
  await dialog
    .getByLabel('Choose a photo')
    .setInputFiles({ name: 'me.png', mimeType: 'image/png', buffer: TEST_PNG });
  await expect(dialog.getByRole('group', { name: 'Photo position' }).locator('img')).toBeVisible();
  await dialog.getByRole('slider', { name: 'Zoom' }).fill('2');
  await dialog.getByRole('button', { name: 'Save photo' }).click();

  await expect(dialog).toBeHidden();
  await expect(page.getByText('Profile photo updated')).toBeVisible();
  await expect(summary.locator('img')).toBeVisible();

  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(summary.locator('img')).toHaveCount(0);
});

test('a member changes their password after a wrong first try', async ({ page }) => {
  await openTab(page, '/profile/security');
  const current = page.getByLabel('Current password', { exact: true });
  await expect(page.getByText('Last changed 3 months ago')).toBeVisible();

  await current.fill('Wrong2026Guess');
  await page.getByLabel('New password', { exact: true }).fill(NEW_PASSWORD);
  await page.getByLabel('Confirm new password', { exact: true }).fill(NEW_PASSWORD);
  await page.getByRole('button', { name: 'Update password' }).click();

  await expect(page.getByText("That isn't your current password.")).toBeVisible();
  await expect(current).toBeFocused();

  await current.fill(VALID_PASSWORD);
  await page.getByRole('button', { name: 'Update password' }).click();

  await expect(page.getByText('Password updated')).toBeVisible();
  await expect(current).toHaveValue('');
  await expect(page.getByText('Last changed just now')).toBeVisible();

  await page.getByRole('button', { name: 'Forgot it?' }).click();
  await expect(page.getByText('Check your email')).toBeVisible();
});

test('a member changes notification settings, undoes it, and resets to default', async ({
  page,
}) => {
  await openTab(page, '/profile/notifications');
  const topicSwitch = (topic: string, channel: string) =>
    page.getByRole('group', { name: topic }).getByRole('switch', { name: channel });

  await expect(topicSwitch('Visit reminders', 'Email')).toHaveAttribute('aria-disabled', 'true');

  await topicSwitch('News and offers', 'Email').click();
  await expect(topicSwitch('News and offers', 'Email')).toBeChecked();
  await page.getByRole('button', { name: 'Save preferences' }).click();

  await expect(page.getByText('Notification preferences saved')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Save preferences' })).toBeDisabled();

  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(topicSwitch('News and offers', 'Email')).not.toBeChecked();

  await page.getByRole('switch', { name: 'Quiet hours' }).click();
  await page.getByRole('button', { name: 'Reset to default' }).click();
  await expect(page.getByText('Notification preferences reset')).toBeVisible();
  await expect(page.getByRole('switch', { name: 'Quiet hours' })).toBeChecked();
});

test('a member opens a receipt and a failed charge from billing history', async ({ page }) => {
  await openTab(page, '/profile/payments');
  const table = page.getByRole('table', { name: 'Billing history' });
  // A heading row and five charges.
  await expect(table.getByRole('row')).toHaveCount(6);

  await page
    .getByRole('button', { name: 'Receipt for 12-Week Metabolic Reset, 1 Dec 2026' })
    .click();
  const receipt = page.getByRole('dialog', { name: 'Receipt · RYH-R-10482' });
  await expect(receipt).toContainText('Paid Tue 1 Dec 2026, 9:41 AM ET');
  await expect(receipt).toContainText('Total paid');
  await expect(receipt.getByRole('button', { name: /Download PDF/ })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(receipt).toBeHidden();

  await page.getByRole('button', { name: /^Details for 12-Week Metabolic Reset/ }).click();
  const details = page.getByRole('dialog', { name: 'Receipt · RYH-R-10481' });
  await expect(details.getByRole('alert')).toContainText('Payment declined');
  await expect(details.getByRole('button', { name: /Download PDF/ })).toHaveCount(0);
  await details.getByRole('button', { name: 'Close' }).click();
  await expect(details).toBeHidden();
});
