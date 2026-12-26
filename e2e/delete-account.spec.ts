import { expect, test, type Page, type Request } from '@playwright/test';

import { logIn } from './support/log-in';
import { mockIdentityApi, VALID_CODE } from './support/mock-identity-api';

/**
 * The site's status (announcements, maintenance) is asked again for visitors after signing out.
 * It's public and nothing of the member's when it goes without their token; with one, it counts.
 */
const isPublicStatus = (sent: Request) =>
  sent.url().endsWith('/v1/platform/status') && sent.headers().authorization === undefined;

// Delete my account (references/delete account, DA·01–06) against the mocked identity API, whose
// answers follow references/api-reference.md → "Delete my account".

const CLOSING = /^Your account will be deleted on \d{1,2} \w{3,4} \d{4}$/;

async function openSecurity(page: Page) {
  await mockIdentityApi(page);
  await page.goto('/login');
  await logIn(page);
  await expect(page).toHaveURL('/home');
  await page.goto('/profile/security');
  await page.getByRole('button', { name: 'Delete account' }).click();
  return page.getByRole('dialog');
}

async function enterCode(page: Page, code: string) {
  await page.getByRole('textbox', { name: 'Digit 1 of 6' }).click();
  await page.keyboard.type(code);
}

test('a member deletes their account, logs back in and keeps it', async ({ page }) => {
  test.slow();
  const dialog = await openSecurity(page);

  await expect(dialog.getByRole('heading', { name: 'Delete your account?' })).toBeVisible();
  await dialog.getByLabel('Why are you leaving? (optional)').selectOption('Privacy concerns');
  await dialog.getByRole('button', { name: 'Delete my account' }).click();

  await expect(dialog.getByRole('heading', { name: 'Confirm it’s you' })).toBeVisible();
  await expect(dialog.getByText(/We sent a 6-digit code to t•••@example\.com/)).toBeVisible();
  await expect(dialog.getByRole('textbox', { name: 'Digit 1 of 6' })).toBeFocused();

  const confirm = dialog.getByRole('button', { name: 'Delete my account' });
  await enterCode(page, '000000');
  await expect(confirm).toBeDisabled();
  await dialog.getByText(/^I understand my account and data will be deleted on/).click();
  await confirm.click();
  await expect(dialog.getByRole('alert')).toHaveText(
    'That code is wrong or has expired. 4 tries left.',
  );

  await enterCode(page, VALID_CODE);
  const request = page.waitForRequest(
    (sent) => sent.method() === 'DELETE' && sent.url().endsWith('/v1/account'),
  );
  await confirm.click();
  expect((await request).postDataJSON()).toEqual({ code: VALID_CODE, reason: 'privacy' });

  // DA·04: signed out, so nothing of the member's is asked for any more.
  await expect(page).toHaveURL('/account-closing');
  const asked: string[] = [];
  page.on('request', (sent) => {
    if (sent.url().includes('/v1/') && !isPublicStatus(sent)) asked.push(sent.url());
  });
  await expect(page.getByRole('heading', { level: 1, name: CLOSING })).toBeVisible();
  await expect(page.getByText(/HIPAA/i)).toHaveCount(0);
  await page.waitForLoadState('networkidle');
  expect(asked).toEqual([]);

  // Logging in isn't enough: the banner says so, and keeps it.
  await page.getByRole('link', { name: 'Log in to keep my account' }).click();
  await logIn(page);
  await expect(page).toHaveURL('/home');
  const banner = page.getByRole('region', { name: CLOSING });
  await expect(banner).toBeVisible();
  await banner.getByRole('button', { name: 'Keep my account' }).click();

  await expect(page.getByText('Your account is staying')).toBeVisible();
  await expect(banner).toHaveCount(0);
  await page.goto('/profile/security');
  await expect(page.getByRole('button', { name: 'Delete account' })).toBeVisible();
});

test('closing the dialog and opening it again carries on with the same code', async ({ page }) => {
  const dialog = await openSecurity(page);
  await dialog.getByRole('button', { name: 'Delete my account' }).click();
  await expect(dialog.getByRole('heading', { name: 'Confirm it’s you' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();

  await page.getByRole('button', { name: 'Delete account' }).click();
  await dialog.getByRole('button', { name: 'Delete my account' }).click();

  await expect(dialog.getByRole('heading', { name: 'Confirm it’s you' })).toBeVisible();
  await expect(dialog.getByText(/You can send a new code in 0:\d\d/)).toBeVisible();
});

test('the closing page only opens right after deleting', async ({ page }) => {
  await mockIdentityApi(page);
  await page.goto('/account-closing');
  await expect(page).toHaveURL('/login');
});

test('after logging out, nothing of the member is asked for or left behind', async ({ page }) => {
  await mockIdentityApi(page);
  await page.goto('/login');
  await logIn(page);
  // Wait for the session before navigating, or the jump can cut the log-in short.
  await expect(page).toHaveURL('/home');
  await page.goto('/profile/payments');
  await expect(page.getByText('12-Week Metabolic Reset').first()).toBeVisible();

  const asked: string[] = [];
  page.on('request', (sent) => {
    if (sent.url().includes('/v1/') && !isPublicStatus(sent)) {
      asked.push(new URL(sent.url()).pathname);
    }
  });
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL('/login');
  await page.waitForLoadState('networkidle');
  expect(asked).toEqual(['/v1/auth/logout']);

  // The next person on the same computer, without a reload: their orders are loaded again.
  const orders = page.waitForRequest((sent) => sent.url().includes('/v1/orders'));
  await logIn(page);
  await page.getByRole('button', { name: 'Jane, account menu' }).click();
  await page.getByRole('menuitem', { name: 'Profile & Settings' }).click();
  await page.getByRole('link', { name: 'Payments & receipts' }).click();
  await orders;
});
