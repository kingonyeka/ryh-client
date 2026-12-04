import { expect, test } from '@playwright/test';

test('the privacy policy contents jump to a section and the tabs reach the other legal pages', async ({
  page,
}) => {
  await page.goto('/privacy');
  await expect(page).toHaveTitle('Privacy policy | Reclaim Your Health');
  await expect(page.getByRole('heading', { level: 1, name: 'Privacy policy' })).toBeVisible();

  const contents = page.getByRole('navigation', { name: 'On this page' }).first();
  await contents.getByRole('link', { name: /Cookies/ }).click();
  await expect(page).toHaveURL('/privacy#cookies');
  await expect(page.getByRole('heading', { level: 2, name: /Cookies/ })).toBeInViewport();
  await expect(contents.getByRole('link', { name: /Cookies/ })).toHaveAttribute(
    'aria-current',
    'location',
  );

  await page
    .getByRole('navigation', { name: 'Legal documents' })
    .getByRole('link', { name: 'Terms' })
    .click();
  await expect(page).toHaveURL('/terms');
});

test('on small screens the contents open from a disclosure', async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 852 });
  await page.goto('/privacy');

  await page.getByText('On this page', { exact: true }).locator('visible=true').click();
  const contents = page.getByRole('navigation', { name: 'On this page' }).locator('visible=true');
  await contents.getByRole('link', { name: /Your choices and rights/ }).click();

  await expect(page).toHaveURL('/privacy#your-choices-and-rights');
});
