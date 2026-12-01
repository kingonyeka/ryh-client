import { expect, test } from '@playwright/test';

test('the landing page leads to sign-up', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Reclaim Your Health');
  await expect(page.getByRole('heading', { level: 1, name: 'Coming soon' })).toBeVisible();

  await page.getByRole('link', { name: 'Sign up' }).click();

  await expect(page).toHaveURL('/signup');
  await expect(page.getByRole('heading', { level: 1, name: 'Create your account' })).toBeVisible();
});

test('health endpoint responds', async ({ request }) => {
  const res = await request.get('/api/health');
  expect(res.ok()).toBeTruthy();
  expect(await res.json()).toEqual({ status: 'ok' });
});
