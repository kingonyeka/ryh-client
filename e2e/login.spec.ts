import { expect, test } from '@playwright/test';

import { logIn } from './support/log-in';
import { mockIdentityApi, VALID_PASSWORD } from './support/mock-identity-api';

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

test('on phones the switch between log in and sign-up sits under the card', async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 852 });
  await page.goto('/login');
  await expect(page.getByRole('link', { name: 'New to Reclaim? Create an account' })).toBeHidden();

  await page.getByRole('link', { name: 'Create an account', exact: true }).click();
  await expect(page).toHaveURL('/signup');

  await page.getByRole('link', { name: 'Log in', exact: true }).click();
  await expect(page).toHaveURL('/login');
});

test.describe('with the identity API', () => {
  // The identity API is stood in for by mockIdentityApi (documented shapes and error codes).
  test.beforeEach(async ({ page }) => {
    await mockIdentityApi(page);
    await page.goto('/login');
  });

  test('a member logs in and lands on home with a welcome-back message', async ({ page }) => {
    await logIn(page, 'test@example.com', VALID_PASSWORD);

    await expect(page).toHaveURL('/home');
    await expect(page.getByRole('heading', { level: 1, name: 'Welcome, Jane' })).toBeVisible();
    await expect(page.getByRole('status').filter({ hasText: 'Welcome back, Jane' })).toBeVisible();

    // D·00 for a member with nothing booked: the assessment first.
    await expect(
      page.getByRole('heading', { level: 2, name: 'Start with your free metabolic assessment' }),
    ).toBeVisible();
    await expect(
      page.getByRole('link', { name: 'Take the free assessment' }).first(),
    ).toHaveAttribute('href', '/assessment');
    await expect(page.getByRole('heading', { name: 'No consultations booked yet' })).toBeVisible();
  });

  test('home has the portal header: Home tab, tabs still to come and the member menu', async ({
    page,
  }) => {
    await logIn(page, 'test@example.com', VALID_PASSWORD);
    await expect(page).toHaveURL('/home');

    // Desktop viewport: the tabs sit in the header.
    const nav = page.getByRole('navigation', { name: 'Main' }).first();
    await expect(nav.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
    await expect(nav.getByRole('link', { name: 'Consultations' })).toHaveAttribute(
      'href',
      '/consultations',
    );
    await expect(nav.getByRole('link', { name: 'Messages' })).toHaveAttribute('href', '/messages');
    await expect(nav.getByRole('link', { name: 'Learn' })).toHaveAttribute('aria-disabled', 'true');
    await expect(page.getByRole('button', { name: 'Notifications' })).toBeDisabled();

    await page.getByRole('button', { name: 'Jane, account menu' }).click();
    await expect(page.getByRole('menuitem', { name: 'Profile & Settings' })).toBeFocused();
    await expect(page.getByRole('menuitem', { name: 'Logout' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('menu')).toBeHidden();
  });

  test('the member menu opens profile and settings, and its tabs switch pages', async ({
    page,
  }) => {
    await logIn(page, 'test@example.com', VALID_PASSWORD);
    await expect(page).toHaveURL('/home');

    await page.getByRole('button', { name: 'Jane, account menu' }).click();
    await page.getByRole('menuitem', { name: 'Profile & Settings' }).click();

    await expect(page).toHaveURL('/profile');
    await expect(page.getByRole('heading', { level: 1, name: 'Profile & settings' })).toBeVisible();
    const settings = page.getByRole('navigation', { name: 'Settings' });
    await expect(settings.getByRole('link', { name: 'Profile' })).toHaveAttribute(
      'aria-current',
      'page',
    );

    await settings.getByRole('link', { name: 'Security' }).click();
    await expect(page).toHaveURL('/profile/security');
    await expect(settings.getByRole('link', { name: 'Security' })).toHaveAttribute(
      'aria-current',
      'page',
    );

    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page).toHaveURL('/login');
  });

  test('a wrong password says how many tries are left until the password is edited', async ({
    page,
  }) => {
    await logIn(page, 'test@example.com', 'Wrong-password1');

    // Filtered by text: Next.js's route announcer is also an alert.
    const alert = page.getByRole('alert').filter({ hasText: "That password doesn't match" });
    await expect(alert).toContainText('2 tries left before we pause log-in for 15 minutes.');
    await expect(page.getByText('Incorrect password.')).toBeVisible();

    await page.getByLabel('Password', { exact: true }).fill(VALID_PASSWORD);
    await expect(alert).toBeHidden();
  });

  test('an unknown email offers to create an account', async ({ page }) => {
    await logIn(page, 'nobody@example.com', VALID_PASSWORD);

    await expect(
      page.getByRole('alert').filter({ hasText: "We couldn't find that account" }),
    ).toContainText('No account uses t•••@example.com.');

    await page.getByRole('link', { name: 'Create an account', exact: true }).click();
    await expect(page).toHaveURL('/signup');
  });

  test('logging out returns to log in with a message, and home then asks to log in', async ({
    page,
  }) => {
    await logIn(page, 'test@example.com', VALID_PASSWORD);
    await expect(page.getByRole('heading', { level: 1, name: 'Welcome, Jane' })).toBeVisible();

    await page.getByRole('button', { name: 'Jane, account menu' }).click();
    await page.getByRole('menuitem', { name: 'Logout' }).click();
    await expect(page).toHaveURL('/login');
    await expect(page.getByRole('status').filter({ hasText: 'Logged out' })).toBeVisible();

    await page.goto('/home');
    await expect(page).toHaveURL('/login');
  });

  test('a member who is still signed in is sent home from log in, sign-up and forgot password', async ({
    page,
  }) => {
    await logIn(page, 'test@example.com', VALID_PASSWORD);
    await expect(page).toHaveURL('/home');

    // Each visit reloads the app, so the session comes back from the refresh cookie.
    // The session check runs after the page loads, which can take a while on the dev server.
    for (const path of ['/login', '/signup', '/forgot-password']) {
      await page.goto(path);
      await expect(page).toHaveURL('/home', { timeout: 15_000 });
    }
  });

  test('a signed-in member can read the landing page and reach the dashboard from its header', async ({
    page,
  }) => {
    await logIn(page, 'test@example.com', VALID_PASSWORD);
    await expect(page).toHaveURL('/home');

    await page.goto('/');
    const dashboard = page.getByRole('banner').getByRole('link', { name: 'Dashboard' });
    await expect(dashboard).toBeVisible({ timeout: 15_000 });
    await expect(page).toHaveURL('/');
    await expect(page.getByRole('banner').getByRole('link', { name: 'Sign in' })).toHaveCount(0);

    await dashboard.click();
    await expect(page).toHaveURL('/home');
  });

  test('Google is announced as coming soon and Apple is hidden', async ({ page }) => {
    await expect(
      page.getByRole('button', { name: 'Continue with Google (coming soon)' }),
    ).toHaveAttribute('aria-disabled', 'true');
    await expect(page.getByRole('button', { name: /Continue with Apple/ })).toHaveCount(0);
  });

  test('a member asks for a sign-in link and can go back to use their password', async ({
    page,
  }) => {
    await page.getByLabel('Email address').fill('test@example.com');
    await page.getByRole('button', { name: 'Email me a sign-in link' }).click();

    await expect(page).toHaveURL('/login/link-sent');
    await expect(page).toHaveTitle('Check your inbox | Reclaim Your Health');
    await expect(page.getByRole('heading', { level: 1, name: 'Check your inbox' })).toBeVisible();
    await expect(page.getByText('test@example.com', { exact: true })).toBeVisible();
    await expect(
      page.getByRole('status').filter({ hasText: 'Check t•••@example.com.' }),
    ).toBeVisible();
    await expect(page.getByRole('button', { name: 'Resend link' })).toBeDisabled();
    await expect(page.getByText(/resend in 0:\d\d\./)).toBeVisible();

    await page.getByRole('link', { name: 'Use my password instead' }).click();
    await expect(page).toHaveURL('/login');
  });
});

test('opening the link-sent page directly goes back to log in', async ({ page }) => {
  await page.goto('/login/link-sent');

  await expect(page).toHaveURL('/login');
  await expect(page.getByRole('heading', { level: 1, name: 'Log in' })).toBeVisible();
});
