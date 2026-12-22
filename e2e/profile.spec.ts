import { expect, test, type Page } from '@playwright/test';

import { logIn } from './support/log-in';
import {
  mockIdentityApi,
  mockImageOptimizer,
  TEST_PNG,
  VALID_CODE,
  VALID_PASSWORD,
} from './support/mock-identity-api';

// Profile & settings (references/profile): each tab's main journey against the mocked identity
// API (and its orders and receipts).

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

test('a member sees their details, with the name no longer editable', async ({ page }) => {
  await openTab(page, '/profile');

  const details = page.getByRole('region', { name: 'Personal details' });
  await expect(details.getByRole('group', { name: 'First name' })).toContainText('Jane');
  await expect(details.getByRole('group', { name: 'Last name' })).toContainText('Test');
  await expect(details.getByRole('textbox')).toHaveCount(0);
  await expect(details.getByRole('button', { name: 'Save changes' })).toHaveCount(0);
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

test('a member opens a receipt from billing history and emails it', async ({ page }) => {
  await openTab(page, '/profile/payments');
  const table = page.getByRole('table', { name: 'Billing history' });
  // A heading row and two payments.
  await expect(table.getByRole('row')).toHaveCount(3);

  await page
    .getByRole('button', { name: 'Receipt for 12-Week Metabolic Reset, 1 Dec 2026' })
    .click();
  const receipt = page.getByRole('dialog', { name: 'Receipt · RYH-2026-000042' });
  await expect(receipt).toContainText('Paid Tue 1 Dec 2026, 9:41 AM ET');
  await expect(receipt).toContainText('Total paid');
  await expect(receipt.getByRole('button', { name: 'Download PDF' })).toBeEnabled();

  await receipt.getByRole('button', { name: 'Email receipt' }).click();
  await expect(page.getByText("We've sent it to test@example.com")).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(receipt).toBeHidden();
});

test('a member changes their email with a code sent to the new address', async ({ page }) => {
  await openTab(page, '/profile');
  const details = page.getByRole('region', { name: 'Personal details' });

  await details.getByRole('button', { name: 'Change email' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Change your email' })).toBeVisible();
  await dialog.getByRole('textbox', { name: 'New email' }).fill('jane.new@example.com');
  await dialog.getByRole('button', { name: 'Send code' }).click();

  await expect(dialog.getByRole('heading', { name: 'Enter the code' })).toBeVisible();
  await expect(dialog).toContainText('We emailed a 6-digit code to jane.new@example.com.');
  await dialog.getByRole('textbox', { name: 'Digit 1 of 6' }).click();
  await page.keyboard.type('111111');
  await dialog.getByRole('button', { name: 'Confirm' }).click();
  await expect(dialog.getByRole('alert')).toHaveText(
    'That code is wrong or has expired. 4 tries left.',
  );

  // Typed again over the wrong one (digits that match included).
  await dialog.getByRole('textbox', { name: 'Digit 1 of 6' }).click();
  await page.keyboard.type(VALID_CODE);
  await dialog.getByRole('button', { name: 'Confirm' }).click();

  await expect(page.getByText('Email updated')).toBeVisible();
  await expect(dialog).toBeHidden();
  await expect(details.getByRole('group', { name: 'Email' })).toContainText('j•••@example.com');
});
