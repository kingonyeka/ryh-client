import { expect, test } from '@playwright/test';

// Everyone pays in US dollars through Stripe (user, 2026-12-21): the same prices wherever the
// visitor is, naira included before.

const PAGES = ['/', '/courses', '/coaching'];

for (const timezoneId of ['Africa/Lagos', 'Europe/London']) {
  test.describe(`in ${timezoneId}`, () => {
    test.use({ timezoneId });

    for (const path of PAGES) {
      test(`${path} shows only dollars`, async ({ page }) => {
        await page.goto(path);

        await expect(page.getByRole('main')).toContainText('$1,497');
        await expect(page.getByRole('main')).not.toContainText('₦');
        await page.getByRole('button', { name: 'Services' }).click();
        await expect(page.getByText('$149').first()).toBeVisible();
      });
    }
  });
}
