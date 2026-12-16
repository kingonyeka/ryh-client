import { expect, test, type Page } from '@playwright/test';

import type { MemberBooking } from '../src/features/consultations/schemas';
import { consultationAnswers, NEXT_ID } from '../src/features/consultations/test-answers';
import { makeMemberBooking } from '../src/features/consultations/test-data';
import { logIn } from './support/log-in';
import { mockIdentityApi } from './support/mock-identity-api';
import { mockPortalApi } from './support/mock-portal-api';
import { mockVisitChanges } from './support/mock-visit-changes';

// Moving and cancelling a visit (references/dashboard/plan.md, slice 3), against a faked API.

test.use({ timezoneId: 'America/New_York' });

const HOUR_MS = 3_600_000;
const inHours = (hours: number) => new Date(Date.now() + hours * HOUR_MS).toISOString();

async function open(
  page: Page,
  booking: MemberBooking,
  options?: Parameters<typeof mockVisitChanges>[2],
) {
  await mockIdentityApi(page);
  await mockPortalApi(page, consultationAnswers(new Date()));
  const sent = await mockVisitChanges(page, booking, options);
  await page.goto('/login');
  await logIn(page);
  await expect(page).toHaveURL('/home');
  return sent;
}

/** The first free time of the first day after the visit's that has any. */
async function pickATime(page: Page) {
  await page.getByRole('button', { name: 'Next week' }).click();
  await page.getByRole('button', { name: /^Wed \d+, 5 open$/ }).click();
  await page
    .getByRole('button', { name: /^\d+:00 AM$/ })
    .first()
    .click();
  await expect(page.getByText('Your current time stays booked until you confirm.')).toBeVisible();
  await page.getByRole('link', { name: 'Continue' }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'Confirm your new time' }),
  ).toBeVisible();
}

test('a member moves a visit, after losing the first time they picked', async ({ page }) => {
  const visit = makeMemberBooking({ id: NEXT_ID, startsAt: inHours(9 * 24) });
  const sent = await open(page, visit, { takenFirst: true });

  await page.goto(`/consultations/${NEXT_ID}`);
  await page.getByRole('link', { name: 'Reschedule' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Pick a new time' })).toBeVisible();
  await pickATime(page);

  await page.getByRole('button', { name: 'Confirm new time' }).click();
  await expect(page.getByText('That time was just booked')).toBeVisible();
  await page.getByRole('link', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Confirm new time' }).click();

  await expect(page.getByRole('heading', { level: 1, name: "You're rescheduled" })).toBeVisible();
  await expect(page.getByText(/^Was /)).toBeVisible();
  expect(sent).toHaveLength(2);
  expect(sent[1]?.body).not.toEqual(sent[0]?.body);
});

test('a member cancels a visit and says why', async ({ page }) => {
  const visit = makeMemberBooking({ id: NEXT_ID, startsAt: inHours(9 * 24) });
  const sent = await open(page, visit);

  await page.goto(`/consultations/${NEXT_ID}`);
  await page.getByRole('button', { name: 'Cancel visit' }).click();
  const drawer = page.getByRole('dialog', { name: 'Cancel your Fit Consultation?' });
  await drawer.getByText('Feeling unwell').click();
  await drawer.getByRole('button', { name: 'Cancel visit' }).click();

  await expect(
    page.getByRole('heading', { level: 1, name: 'Your Fit Consultation is cancelled' }),
  ).toBeVisible();
  await expect(page.getByText("You're refunded in full")).toBeVisible();
  expect(sent).toEqual([
    { path: `/bookings/${NEXT_ID}/cancel`, body: { reason: 'Feeling unwell' } },
  ]);
});

test('the email link explains that it is too late to move it', async ({ page }) => {
  const soon = makeMemberBooking({
    id: NEXT_ID,
    startsAt: inHours(18.5),
    visit: { canReschedule: false, canCancel: false },
  });
  await open(page, soon);

  await page.goto(`/consultations/${NEXT_ID}/reschedule`);
  await expect(
    page.getByRole('heading', { level: 1, name: "It's less than 24 hours to go" }),
  ).toBeVisible();
  await expect(page.getByText('In 18 hours')).toBeVisible();
});
