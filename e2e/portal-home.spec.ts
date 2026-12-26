import { expect, test, type Page } from '@playwright/test';

import {
  COURSE_ONLY,
  nextVisitAnswers,
  programCompleteAnswers,
  type HomeAnswers,
} from '../src/features/portal/test-data';
import { FEED_LINK, NO_FEED, syncedFeed } from '../src/features/calendar-sync/test-data';
import { logIn } from './support/log-in';
import { CORS_HEADERS, mockIdentityApi } from './support/mock-identity-api';
import { mockPortalApi } from './support/mock-portal-api';

// The portal's home for each kind of member (references/dashboard/plan.md, slice 1), against a
// faked API.

async function openHome(page: Page, answers: HomeAnswers) {
  await mockIdentityApi(page);
  await mockPortalApi(page, answers);
  await page.goto('/login');
  await logIn(page);
  await expect(page).toHaveURL('/home');
}

test('a member with a consultation sees the countdown and what suits them', async ({ page }) => {
  await openHome(page, nextVisitAnswers(new Date()));

  const visit = page.getByRole('region', { name: 'Metabolic Reset Fit Consultation' });
  await expect(visit.getByRole('img', { name: /^Starts in 3 days/ })).toBeVisible();
  await expect(page.getByText('Matches your profile')).toBeVisible();

  await page.getByRole('link', { name: 'View your purchases and receipts' }).click();
  await expect(page).toHaveURL('/profile/payments');
});

test('a member in the program sees their week and can book a consultation', async ({ page }) => {
  await openHome(page, COURSE_ONLY);

  await expect(page.getByRole('progressbar')).toHaveAttribute(
    'aria-valuetext',
    'Week 6 of 12, 48%',
  );
  await expect(
    page.getByRole('region', { name: 'Movement that fits your life' }).getByRole('listitem'),
  ).toHaveCount(5);

  await page
    .getByRole('region', { name: /^Halfway there/ })
    .getByRole('link', { name: 'Book a consultation' })
    .click();
  await expect(page).toHaveURL('/book?only=consultations');
});

test('a member who finished the program downloads their certificate', async ({ page }) => {
  await openHome(page, programCompleteAnswers(new Date()));
  await page.route('**/v1/certificates/cert-1/pdf', (route) =>
    route.request().method() === 'OPTIONS'
      ? route.fallback()
      : route.fulfill({
          status: 200,
          headers: { ...CORS_HEADERS, 'content-type': 'application/pdf' },
          body: '%PDF-1.4',
        }),
  );

  await expect(page.getByRole('heading', { level: 1, name: 'You did it, Jane' })).toBeVisible();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download certificate' }).click();

  expect((await download).suggestedFilename()).toBe('RYH-MR-1001.pdf');
});

test('Sync calendar goes away once Google has read the calendar link', async ({ page }) => {
  // The API knows a calendar has it once a calendar app fetches the link (syncedAt).
  let isSynced = false;
  await mockIdentityApi(page);
  await mockPortalApi(page, nextVisitAnswers(new Date()));
  await page.route(/\/v1\/(calendar-feed|coaching\/calendar)$/, (route) => {
    const request = route.request();
    if (request.method() === 'OPTIONS')
      return route.fulfill({ status: 204, headers: CORS_HEADERS });
    const isPost = request.method() === 'POST';
    const isOneLink = request.url().endsWith('/calendar-feed');
    const body = isPost ? FEED_LINK : isOneLink && isSynced ? syncedFeed() : NO_FEED;
    return route.fulfill({
      status: isPost ? 201 : 200,
      headers: { ...CORS_HEADERS, 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
  });
  await page.goto('/login');
  await logIn(page);
  await expect(page).toHaveURL('/home');

  const hero = page.getByRole('region', { name: 'Metabolic Reset Fit Consultation' });
  await hero.getByRole('button', { name: 'Sync calendar' }).click();
  const dialog = page.getByRole('dialog', { name: 'Sync your calendar' });
  await expect(dialog.getByRole('link', { name: /Add to Google Calendar/ })).toHaveAttribute(
    'href',
    FEED_LINK.googleUrl,
  );

  // Google reads it while the dialog is open: the dialog checks every few seconds.
  isSynced = true;
  await expect(dialog.getByText('Your calendar is synced')).toBeVisible({ timeout: 15_000 });
  await dialog.getByRole('button', { name: 'Close' }).click();
  await expect(hero.getByRole('button', { name: 'Sync calendar' })).toHaveCount(0);

  await page.goto('/calendar');
  await expect(page.getByRole('button', { name: 'Calendar synced' })).toBeVisible();
});
