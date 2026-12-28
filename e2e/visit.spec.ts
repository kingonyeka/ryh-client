import { expect, test, type Page } from '@playwright/test';

import { consultationAnswers, NEXT_ID } from '../src/features/consultations/test-answers';
import { makeMemberBooking } from '../src/features/consultations/test-data';
import { notesStore } from '../src/features/notes/test-data';
import type { VisitRoom } from '../src/features/visit/schemas';
import { logIn } from './support/log-in';
import { mockIdentityApi } from './support/mock-identity-api';
import { mockNotesApi } from './support/mock-notes-api';
import { mockPortalApi } from './support/mock-portal-api';
import { mockVisit } from './support/mock-visit';

// The visit (references/dashboard/plan.md, slice 4), with Chromium's own pretend camera and mic.
// Real video needs a Daily room, so the call runs in the API's test room here.

test.use({
  permissions: ['camera', 'microphone'],
  launchOptions: {
    args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'],
  },
});

const MINUTE_MS = 60_000;
const VISIT_PATH = `/consultations/${NEXT_ID}/visit`;

/** Signed in, ten minutes before the call. */
async function open(page: Page, room?: Partial<VisitRoom>) {
  const soon = makeMemberBooking({
    id: NEXT_ID,
    startsAt: new Date(Date.now() + 10 * MINUTE_MS).toISOString(),
    visit: { canCheckIn: true, canReschedule: false, canCancel: false },
  });
  await mockIdentityApi(page);
  await mockPortalApi(page, {
    ...consultationAnswers(new Date()),
    '/bookings': { upcoming: [soon], past: [] },
    [`/bookings/${NEXT_ID}`]: soon,
  });
  const notes = notesStore(new Date());
  const [consultation] = notes.mine.consultations;
  if (consultation) Object.assign(consultation, { bookingId: NEXT_ID, notes: [] });
  await mockNotesApi(page, notes);
  const visit = await mockVisit(page, NEXT_ID, room);
  await page.goto('/login');
  await logIn(page);
  await expect(page).toHaveURL('/home');
  return visit;
}

const heading = (page: Page, name: string | RegExp) =>
  page.getByRole('heading', { level: 1, name });

test('a member goes from home through the waiting room to the call, and leaves', async ({
  page,
}) => {
  const visit = await open(page);
  await page.getByRole('link', { name: 'Join now' }).click();
  await expect(page).toHaveURL(VISIT_PATH);

  await page.getByRole('button', { name: 'Agree and continue' }).click();
  await expect(page.getByText('Your camera and mic are on')).toBeVisible();
  // The picture is really playing, not only there.
  await expect
    .poll(() => page.locator('video').evaluate((video: HTMLVideoElement) => video.videoWidth))
    .toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Looks good' }).click();

  await expect(heading(page, 'Dr. Dieter will let you in shortly')).toBeVisible();
  await page.getByRole('textbox', { name: 'Your question' }).fill('Is coffee fine?');
  await page.getByRole('button', { name: 'Send question' }).click();
  await expect(page.getByText('Sent to Dr. Dieter')).toBeVisible();

  visit.set({ state: 'admitted', admitted: true });
  await expect(page.getByText(/This is a test call/)).toBeVisible();
  visit.ask({ id: 'd-1', kind: 'scale', prompt: 'How is your energy, 1 to 5?' });
  await page.getByRole('button', { name: 'Answer', exact: true }).click();
  await page.getByRole('button', { name: '4', exact: true }).click();
  await expect(page.getByText('You answered: 4')).toBeVisible();

  await page.getByRole('button', { name: 'Notes', exact: true }).click();
  const notes = page.getByRole('complementary', { name: 'Notes' });
  await notes.getByRole('textbox', { name: 'Add a note' }).fill('Coffee is fine before noon.');
  await notes.getByRole('button', { name: 'Save note' }).click();
  await expect(notes.getByRole('list', { name: 'Your notes' })).toContainText('Coffee is fine');

  await page.getByRole('button', { name: 'Leave', exact: true }).click();
  await page.getByRole('button', { name: 'Leave call' }).click();
  await expect(heading(page, 'You left the call')).toBeVisible();

  visit.set({ state: 'completed', admitted: false });
  await expect(heading(page, 'Call ended · 1 min')).toBeVisible();
  // React runs effects twice on the dev server, so joining can be sent twice there.
  expect([...new Set(visit.sent.map(({ path }) => path))]).toEqual([
    '/check-in',
    '/questions',
    '/join',
    '/questions/d-1/answer',
  ]);
  expect(visit.sent[0]?.body).toEqual({ transcriptConsent: true });
});

test('someone who said no to recording is not seen or heard until it is off', async ({ page }) => {
  const visit = await open(page, { recording: true });
  await page.goto(VISIT_PATH);
  await page.getByRole('button', { name: 'Continue without agreeing' }).click();
  await page.getByRole('button', { name: 'Looks good' }).click();
  await expect(heading(page, 'Dr. Dieter will let you in shortly')).toBeVisible();
  visit.set({ state: 'admitted', admitted: true });

  await expect(page.getByRole('heading', { name: 'Your camera and mic are off' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Unmute' })).toBeDisabled();
  await page.getByRole('button', { name: 'Ask Dr. Dieter to turn it off' }).click();
  await expect(page.getByText(/We've asked Dr. Dieter/)).toBeVisible();

  visit.set({ recording: false });
  await page.getByRole('button', { name: 'Unmute' }).click();
  await expect(page.getByRole('button', { name: 'Mute' })).toBeVisible();
});

test('the email link "Dr. Dieter is ready" opens the visit', async ({ page }) => {
  await open(page);
  await page.goto(`/consultations/${NEXT_ID}/waiting-room`);
  await expect(page).toHaveURL(VISIT_PATH);
  await expect(heading(page, 'This call will be recorded')).toBeVisible();
});
