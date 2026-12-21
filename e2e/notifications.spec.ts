import { expect, test } from '@playwright/test';

import { logIn } from './support/log-in';
import { mockIdentityApi } from './support/mock-identity-api';

// The bell in the portal header (references/api-reference.md → Notifications), against the
// mocked API: one unread notification that links to Profile, one read one without a link.

test('a member reads a notification from the bell and it is no longer new', async ({ page }) => {
  await mockIdentityApi(page);
  await page.goto('/login');
  await logIn(page);
  await expect(page).toHaveURL('/home');

  const bell = page.getByRole('button', { name: 'Notifications, 1 unread' });
  await bell.click();
  const panel = page.getByRole('region', { name: 'Notifications' });
  await expect(panel.getByRole('region', { name: 'Today' })).toContainText(
    'Add a photo to your profile',
  );
  await expect(panel.getByRole('region', { name: 'Earlier' })).toContainText('Welcome to Reclaim');

  await panel.getByRole('link', { name: /Add a photo to your profile/ }).click();
  await expect(page).toHaveURL('/profile');
  await expect(panel).toBeHidden();
  await expect(page.getByRole('button', { name: 'Notifications', exact: true })).toBeVisible();
});

test('mark all read clears the count, and Esc closes the list', async ({ page }) => {
  await mockIdentityApi(page);
  await page.goto('/login');
  await logIn(page);

  await page.getByRole('button', { name: 'Notifications, 1 unread' }).click();
  const panel = page.getByRole('region', { name: 'Notifications' });
  await panel.getByRole('button', { name: 'Mark all read' }).click();
  await expect(page.getByRole('button', { name: 'Notifications', exact: true })).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(page.getByRole('button', { name: 'Notifications', exact: true })).toBeFocused();
});
