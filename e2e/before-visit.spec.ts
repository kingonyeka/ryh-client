import { expect, test, type Page } from '@playwright/test';

import { consultationAnswers, NEXT_ID } from '../src/features/consultations/test-answers';
import { makePrep, makePrepTask } from '../src/features/consultations/test-data';
import { logIn } from './support/log-in';
import { mockIdentityApi } from './support/mock-identity-api';
import { mockPortalApi } from './support/mock-portal-api';
import { mockPrepApi } from './support/mock-prep-api';

// "Before your visit" (references/dashboard/plan.md, slice 9) against a faked API whose tasks
// tick themselves as results are uploaded and readings logged.

/** Midday in New York (playwright.config's zone), so the answers and the page agree on today. */
function middayInNewYork() {
  const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date());
  return new Date(`${day}T17:00:00Z`);
}

async function openVisit(page: Page) {
  const now = middayInNewYork();
  await page.clock.install({ time: now });
  const answers = consultationAnswers(now);
  const startsAt = (answers[`/bookings/${NEXT_ID}/prep`] as { startsAt: string }).startsAt;
  await mockIdentityApi(page);
  await mockPortalApi(page, answers);
  const prep = makePrep(NEXT_ID, startsAt);
  const [, upload, weighIn, checkIn] = prep.prep?.tasks ?? [];
  await mockPrepApi(
    page,
    makePrep(NEXT_ID, startsAt, [
      makePrepTask({ progress: { done: 6, of: 7 }, done: false }),
      ...[upload, weighIn, checkIn].filter((task) => task !== undefined),
    ]),
    now,
  );
  await page.goto('/login');
  await logIn(page);
  await expect(page).toHaveURL('/home');
  await page.goto(`/consultations/${NEXT_ID}`);
  return page.getByRole('region', { name: 'Before your visit' });
}

test('a member uploads a result for Dr. Dieter and sees it ticked', async ({ page }) => {
  const card = await openVisit(page);
  await expect(card.getByText('0 of 5 done')).toBeVisible();

  await card.getByRole('button', { name: /^Upload results/ }).click();
  const drawer = page.getByRole('dialog', { name: 'Upload your results' });
  await drawer.getByLabel('Your file').setInputFiles({
    name: 'results.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from('%PDF-1.4'),
  });
  await expect(drawer.getByText('results.pdf')).toBeVisible();
  await drawer.getByRole('button', { name: 'Upload' }).click();

  await expect(page.getByText('Fasting blood test uploaded')).toBeVisible();
  await expect(page.getByRole('button', { name: 'View' })).toBeVisible();
  await expect(card.getByText('Uploaded')).toBeVisible();
  await expect(card.getByText('1 of 5 done')).toBeVisible();
});

test('a member logs the last blood-pressure reading Dr. Dieter asked for', async ({ page }) => {
  const card = await openVisit(page);
  await expect(card.getByText('6 of 7 readings logged')).toBeVisible();

  await card.getByRole('button', { name: /^Log a reading/ }).click();
  const drawer = page.getByRole('dialog', { name: 'Log your blood pressure' });
  await drawer.getByRole('textbox', { name: 'Top number (systolic)' }).fill('128');
  await drawer.getByRole('textbox', { name: 'Bottom number (diastolic)' }).fill('82');
  await drawer.getByRole('button', { name: /Save reading/ }).click();

  await expect(page.getByText('Reading saved')).toBeVisible();
  await expect(card.getByText('7 of 7 readings logged')).toBeVisible();
  await expect(card.getByText('1 of 5 done')).toBeVisible();
});
