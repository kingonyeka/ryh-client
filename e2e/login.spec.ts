import { expect, test } from '@playwright/test';

test('sign-up links to log in, which checks the form and links back to sign-up', async ({
  page,
}) => {
  await page.goto('/signup');
  await page.getByRole('link', { name: 'Already have an account? Log in' }).click();

  await expect(page).toHaveURL('/login');
  await expect(page).toHaveTitle('Log in | Reclaim Your Health');
  await expect(page.getByRole('heading', { level: 1, name: 'Log in' })).toBeVisible();

  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByText('Enter your email address.')).toBeVisible();
  await expect(page.getByText('Enter your password.')).toBeVisible();
  await expect(page.getByLabel('Email address')).toBeFocused();

  await page.getByRole('link', { name: 'New to Reclaim? Create an account' }).click();
  await expect(page).toHaveURL('/signup');
});
