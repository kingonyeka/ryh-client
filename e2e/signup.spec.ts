import { expect, test, type Page } from '@playwright/test';

import { TEST_ACCOUNT } from '../src/test/account';
import { CORS_HEADERS, mockIdentityApi, VALID_CODE } from './support/mock-identity-api';

// The identity API is stood in for by mockIdentityApi (documented shapes and error codes),
// so these run without a backend.
test.beforeEach(async ({ page }) => {
  await mockIdentityApi(page);
});

const DETAILS = {
  fullName: 'Jane Test',
  email: 'test@example.com',
  phone: '+1 555 014 2290',
};
const PASSWORD = 'Password12';

async function submitDetails(page: Page) {
  await page.goto('/signup');
  await page.getByLabel('Full name').fill(DETAILS.fullName);
  await page.getByLabel('Email address').fill(DETAILS.email);
  await page.getByLabel('Mobile number').fill(DETAILS.phone);
  await page.getByRole('button', { name: 'Send my code' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Enter your code' })).toBeVisible();
  await expect(page).toHaveURL('/signup/verify');
}

async function enterCode(page: Page, code: string) {
  await page.getByRole('textbox', { name: 'Digit 1 of 6' }).fill(code);
  await page.getByRole('button', { name: 'Verify & continue' }).click();
}

test('the phone number is optional', async ({ page }) => {
  const register = page.waitForRequest(
    (request) => request.url().endsWith('/auth/register') && request.method() === 'POST',
  );
  await page.goto('/signup');
  await page.getByLabel('Full name').fill(DETAILS.fullName);
  await page.getByLabel('Email address').fill(DETAILS.email);
  await page.getByRole('button', { name: 'Send my code' }).click();

  await expect(page).toHaveURL('/signup/verify');
  expect((await register).postDataJSON()).toEqual({
    fullName: DETAILS.fullName,
    email: DETAILS.email,
  });
});

test('a new patient signs up and is welcomed on home by the product tour', async ({ page }) => {
  // As the API answers for an account that was just made.
  await page.route('**/v1/account/me', (route) => {
    if (route.request().method() !== 'GET') return route.fallback();
    return route.fulfill({
      status: 200,
      headers: { ...CORS_HEADERS, 'content-type': 'application/json' },
      body: JSON.stringify({ ...TEST_ACCOUNT, tour: { completedAt: null } }),
    });
  });
  await submitDetails(page);
  await expect(page.getByText(DETAILS.email)).toBeVisible();

  await enterCode(page, VALID_CODE);
  await expect(page.getByRole('heading', { level: 1, name: 'Create a password' })).toBeVisible();
  await expect(page).toHaveURL('/signup/password');

  const createAccount = page.getByRole('button', { name: 'Create account & continue' });
  await expect(createAccount).toBeDisabled();
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByLabel('Confirm password', { exact: true }).fill(PASSWORD);
  await expect(page.getByText('Strong password')).toBeVisible();
  await createAccount.click();

  await expect(page.getByRole('heading', { level: 1, name: 'You’re all set, Jane' })).toBeVisible();
  await expect(page).toHaveURL('/signup/done');

  await page.getByRole('link', { name: 'Go to my dashboard' }).click();

  await expect(page).toHaveURL('/home');
  await expect(page.getByRole('dialog', { name: 'Welcome to Reclaim, Jane' })).toBeVisible();
});

test('a wrong code asks to try again, and a new code can be requested', async ({ page }) => {
  await submitDetails(page);

  await enterCode(page, '123456');
  await expect(page.getByRole('heading', { level: 1, name: "Let's try that again" })).toBeVisible();
  // Filtered by text: Next.js's route announcer is also an alert.
  await expect(
    page.getByRole('alert').filter({ hasText: 'That code is invalid or has expired' }),
  ).toBeVisible();

  await page.getByRole('button', { name: "Didn't get it? Resend code" }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'A new code is on its way' }),
  ).toBeVisible();
  await expect(page.getByText(/You can request another code in 00:\d\d\./)).toBeVisible();

  await enterCode(page, VALID_CODE);
  await expect(page).toHaveURL('/signup/password');
});

test('going back to edit keeps the details already entered', async ({ page }) => {
  await submitDetails(page);

  await page.getByRole('link', { name: 'Wrong email or number? Go back and edit' }).click();

  await expect(page).toHaveURL('/signup');
  await expect(page.getByLabel('Full name')).toHaveValue(DETAILS.fullName);
  await expect(page.getByLabel('Email address')).toHaveValue(DETAILS.email);
  // The "+" is part of the field, not its text (feedback round 5).
  await expect(page.getByLabel('Mobile number')).toHaveValue(DETAILS.phone.replace(/^\+/, ''));
});

for (const step of ['/signup/verify', '/signup/password', '/signup/done']) {
  test(`opening ${step} directly starts sign-up from the beginning`, async ({ page }) => {
    await page.goto(step);

    await expect(page).toHaveURL('/signup');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Create your account' }),
    ).toBeVisible();
  });
}

test('a signed-in patient can log out and is then signed out of home', async ({ page }) => {
  await submitDetails(page);
  await enterCode(page, VALID_CODE);
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByLabel('Confirm password', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Create account & continue' }).click();
  await page.getByRole('link', { name: 'Go to my dashboard' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Welcome, Jane' })).toBeVisible();

  // A reload clears the in-memory token; the refresh cookie (mocked) restores the session.
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'Welcome, Jane' })).toBeVisible();

  await page.getByRole('button', { name: 'Jane, account menu' }).click();
  await page.getByRole('menuitem', { name: 'Logout' }).click();
  await expect(page).toHaveURL('/login');

  await page.goto('/home');
  await expect(page).toHaveURL('/login');
});
