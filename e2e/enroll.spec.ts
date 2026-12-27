import { expect, test, type Page } from '@playwright/test';

import { logIn } from './support/log-in';
import { mockCoachingApi } from './support/mock-coaching-api';
import { mockIdentityApi } from './support/mock-identity-api';

// Joining the 12-week program: the safety check (references/Security Check/plan.md), one question
// at a time, before picking a start date. Against a faked API.

const QUESTIONS = [
  'Are you under 18?',
  'Have you ever had an eating disorder?',
  'Have you had surgery in the last 3 months?',
];

const heading = (page: Page, name: string | RegExp) =>
  page.getByRole('heading', { level: 1, name });

async function openCheck(page: Page, { isMember }: { isMember: boolean }) {
  await mockIdentityApi(page);
  await mockCoachingApi(page);
  if (isMember) {
    await page.goto('/login');
    await logIn(page);
    await expect(page).toHaveURL('/home');
  }
  await page.goto('/enroll/cohort');
  await expect(page).toHaveURL('/enroll/check');
  await expect(heading(page, 'Before you start: a few things about you')).toBeVisible();
  await page.getByRole('link', { name: 'Answer the questions' }).click();
}

async function answer(page: Page, title: string, option: string) {
  await expect(heading(page, title)).toBeVisible();
  await page.getByRole('radiogroup').getByText(option, { exact: true }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
}

test('a member answers one question at a time, then joins the next cohort', async ({ page }) => {
  await openCheck(page, { isMember: true });
  await answer(page, 'What is your sex?', 'Female');
  await expect(heading(page, QUESTIONS[0] ?? '')).toBeVisible();

  // The browser's Back keeps the answers, and they can be changed.
  await page.goBack();
  await expect(page.getByRole('radio', { name: 'Female' })).toBeChecked();
  await answer(page, 'What is your sex?', 'Male');

  const sent = page.waitForRequest(
    (request) => request.method() === 'POST' && request.url().endsWith('/coaching/screening'),
  );
  for (const title of QUESTIONS) await answer(page, title, 'No');
  expect((await sent).postDataJSON()).toEqual({
    answers: {
      under18: false,
      eatingDisorder: false,
      recentSurgery: false,
    },
  });

  await expect(heading(page, "You're all set")).toBeVisible();
  await page.getByRole('link', { name: 'Join the January cohort' }).click();
  await expect(page).toHaveURL('/enroll/cohort');
  // The date is set, not a choice (user, 2026-12-24).
  await expect(
    page.getByRole('region', { name: 'Your start date' }).getByText('Mon, Jan 11, 2027'),
  ).toBeVisible();
});

test('a "yes" still asks the rest, then goes on to the start dates', async ({ page }) => {
  await openCheck(page, { isMember: true });
  await answer(page, 'What is your sex?', 'Male');
  await answer(page, QUESTIONS[0] ?? '', 'Yes');
  await answer(page, QUESTIONS[1] ?? '', 'No');
  await answer(page, QUESTIONS[2] ?? '', 'No');

  // A "yes" no longer stops anyone: Dr. Dieter reads it to tailor the program (feedback round 5).
  await expect(heading(page, "You're all set")).toBeVisible();
  await expect(page.getByText("Let's talk first")).toHaveCount(0);
});

test('a guest answers first, then logs in without answering again', async ({ page }) => {
  await openCheck(page, { isMember: false });
  await answer(page, 'What is your sex?', 'Male');
  for (const title of QUESTIONS) await answer(page, title, 'No');
  await expect(heading(page, "You're all set")).toBeVisible();
  expect(page.url()).not.toMatch(/male|yes|no\b/);

  await page.getByRole('link', { name: 'Join the January cohort' }).click();
  await expect(page).toHaveURL('/signup?next=%2Fenroll%2Fcohort');
  await page
    .getByRole('link', { name: /log in/i })
    .first()
    .click();
  await expect(heading(page, 'Log in')).toBeVisible();
  await logIn(page);

  await expect(page).toHaveURL('/enroll/cohort');
  await expect(
    page.getByRole('region', { name: 'Your start date' }).getByText('Mon, Jan 11, 2027'),
  ).toBeVisible();
});

test('Back returns to the page that opened the check', async ({ page }) => {
  await mockIdentityApi(page);
  await mockCoachingApi(page);
  await page.goto('/coaching');
  await page
    .getByRole('complementary', { name: 'Next cohort' })
    .getByRole('link', { name: /^Join the .+ cohort$/ })
    .click();

  // Signed out: the start dates send them to the check, which keeps where they came from.
  await expect(page).toHaveURL('/enroll/check?from=%2Fcoaching');
  await expect(heading(page, 'Before you start: a few things about you')).toBeVisible();
  await page.getByRole('link', { name: 'Answer the questions' }).click();
  await expect(heading(page, 'What is your sex?')).toBeVisible();
  await page.getByRole('link', { name: 'Back' }).click();
  await expect(page).toHaveURL('/enroll/check?from=%2Fcoaching');
  await page.getByRole('link', { name: 'Back' }).click();
  await expect(page).toHaveURL('/coaching');
});

test("Back goes to the program's page when nothing opened the check", async ({ page }) => {
  await mockIdentityApi(page);
  await mockCoachingApi(page);
  await page.goto('/enroll/check');
  await expect(heading(page, 'Before you start: a few things about you')).toBeVisible();
  await page.getByRole('link', { name: 'Back' }).click();
  // /book lists the consultations only (Updated Learn, decision 4).
  await expect(page).toHaveURL('/coaching');
});
