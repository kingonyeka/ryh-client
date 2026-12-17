import { expect, test } from '@playwright/test';

// Prices follow where the visitor is, as checkout does (user, 2026-12-17): naira in Nigeria,
// dollars where we have no local price.

const DOLLARS = /\$\d/;
const PAGES = ['/', '/courses', '/coaching'];

test.describe('in Nigeria', () => {
  test.use({ timezoneId: 'Africa/Lagos' });

  for (const path of PAGES) {
    test(`${path} shows only naira`, async ({ page }) => {
      await page.goto(path);

      await expect(page.getByRole('main')).toContainText('₦750,000');
      await expect(page.getByRole('main')).not.toContainText(DOLLARS);
      await page.getByRole('button', { name: 'Services' }).click();
      await expect(page.getByText('₦75,000').first()).toBeVisible();
    });
  }
});

test.describe('in the UK', () => {
  test.use({ timezoneId: 'Europe/London' });

  test('the landing page shows only dollars', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('main')).toContainText('$1,497');
    await expect(page.getByRole('main')).not.toContainText('₦');
  });
});
