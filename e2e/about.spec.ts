import { expect, test } from '@playwright/test';

test('Meet Dr. Dieter and the footer link both reach the physician section', async ({ page }) => {
  await page.goto('/about');

  await page.getByRole('link', { name: 'Meet Dr. Dieter' }).click();
  await expect(page).toHaveURL('/about#physician');
  await expect(
    page.getByRole('heading', { level: 2, name: 'Dr. Dieter Wefuan, MD' }),
  ).toBeInViewport();

  await page.goto('/');
  await page
    .getByRole('navigation', { name: 'Footer' })
    .getByRole('link', { name: 'Our physician' })
    .click();
  await expect(page).toHaveURL('/about#physician');
  await expect(
    page.getByRole('heading', { level: 2, name: 'Dr. Dieter Wefuan, MD' }),
  ).toBeInViewport();
});
