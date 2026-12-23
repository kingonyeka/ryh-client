import { expect, test, type Page } from '@playwright/test';

import { COURSE_ONLY } from '../src/features/portal/test-data';
import { logIn } from './support/log-in';
import { mockIdentityApi } from './support/mock-identity-api';
import { mockPortalApi } from './support/mock-portal-api';
import { mockWeightApi } from './support/mock-weight-api';

// My weight journey (references/dashboard/plan.md, slice 7) against a faked API that keeps what
// is logged, edited and deleted.

async function signIn(page: Page) {
  await mockIdentityApi(page);
  await mockPortalApi(page, COURSE_ONLY);
  await mockWeightApi(page);
  await page.goto('/login');
  await logIn(page);
  await expect(page).toHaveURL('/home');
}

test('a member logs a weight through the quick check and sees it logged', async ({ page }) => {
  await signIn(page);

  // Home's weight card, beside the week's lessons.
  const card = page.getByRole('region', { name: 'Current weight' });
  await expect(card.getByText('6.4 kg since you started')).toBeVisible();

  await page.getByRole('button', { name: 'Jane, account menu' }).click();
  await page.getByRole('menuitem', { name: 'My weight journey' }).click();
  await expect(page).toHaveURL('/progress/weight');
  await expect(page.getByRole('heading', { level: 1, name: 'My weight journey' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Your trend' })).toBeVisible();

  await page.getByRole('button', { name: 'Log new weight' }).click();
  const drawer = page.getByRole('dialog', { name: 'Log your weight' });
  await drawer.getByLabel('Weight in kg').fill('94.6');
  await drawer.getByRole('button', { name: /Save entry/ }).click();

  // Over 3 kg since the last entry: the API asks first.
  await expect(drawer.getByText('Quick check')).toBeVisible();
  await expect(drawer.getByText(/4\.0 kg less than your last entry \(98\.6 kg\)/)).toBeVisible();
  await drawer.getByRole('button', { name: "Yes, it's correct" }).click();

  await expect(page).toHaveURL(/\/progress\/weight\/logged\?entry=entry-9$/);
  await expect(
    page.getByRole('heading', { level: 1, name: /^Logged — 4\.0 kg down since/ }),
  ).toBeVisible();
  await expect(page.getByText('New lowest weight')).toBeVisible();

  await page.getByRole('link', { name: 'Back to my journey' }).click();
  await expect(page).toHaveURL('/progress/weight');
  await expect(
    page.getByRole('region', { name: 'Recent entries' }).getByText('94.6 kg'),
  ).toBeVisible();
});

test('a member edits an entry from all entries', async ({ page }) => {
  await signIn(page);
  await page.goto('/progress/weight/entries');

  await expect(page.getByRole('heading', { level: 1, name: 'All entries' })).toBeVisible();
  const table = page.getByRole('table');
  await expect(table.getByRole('row')).toHaveCount(9);

  await table
    .getByRole('button', { name: /^Edit the entry of/ })
    .first()
    .click();
  const drawer = page.getByRole('dialog');
  await expect(drawer.getByText('Edit entry')).toBeVisible();
  await drawer.getByLabel('Weight in kg').fill('98.2');
  await drawer.getByRole('button', { name: 'Save changes' }).click();

  await expect(page.getByText('Entry updated')).toBeVisible();
  await expect(table.getByRole('row').nth(1)).toContainText('98.2 kg');
});
