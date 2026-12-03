import type { Page } from '@playwright/test';

import { VALID_PASSWORD } from './mock-identity-api';

/** Fills in and submits the log-in form (the page must already be on /login). */
export async function logIn(page: Page, email = 'test@example.com', password = VALID_PASSWORD) {
  await page.getByLabel('Email address').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Log in' }).click();
}
