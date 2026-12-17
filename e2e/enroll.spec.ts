import { expect, test, type Page } from '@playwright/test';

import { logIn } from './support/log-in';
import { mockCoachingApi } from './support/mock-coaching-api';
import { mockIdentityApi } from './support/mock-identity-api';

// Joining the 12-week program: the safety check (references/Security Check/plan.md), one question
// at a time, before picking a start date. Against a faked API.

const PREGNANT = 'Are you pregnant or breastfeeding?';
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
  await expect(heading(page, 'Before you start: a quick safety check')).toBeVisible();
  await page.getByRole('link', { name: 'Start safety check' }).click();
}

async function answer(page: Page, title: string, option: string) {
  await expect(heading(page, title)).toBeVisible();
  await page.getByRole('radiogroup').getByText(option, { exact: true }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
}

test('a member answers one question at a time, then picks a start date', async ({ page }) => {
  await openCheck(page, { isMember: true });
  await answer(page, 'What is your sex?', 'Female');
  await answer(page, PREGNANT, 'No');
  await expect(heading(page, QUESTIONS[0] ?? '')).toBeVisible();

  // The browser's Back keeps the answers; changing to "Male" drops the pregnancy question.
  await page.goBack();
  await expect(heading(page, PREGNANT)).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('radio', { name: 'Female' })).toBeChecked();
  await answer(page, 'What is your sex?', 'Male');

  const sent = page.waitForRequest(
    (request) => request.method() === 'POST' && request.url().endsWith('/coaching/screening'),
  );
  for (const title of QUESTIONS) await answer(page, title, 'No');
  expect((await sent).postDataJSON()).toEqual({
    answers: {
      pregnantOrBreastfeeding: false,
      under18: false,
      eatingDisorder: false,
      recentSurgery: false,
    },
  });

  await expect(heading(page, "You're good to go")).toBeVisible();
  await page.getByRole('link', { name: 'Pick your start date' }).click();
  await expect(page).toHaveURL('/enroll/cohort');
  await expect(page.getByRole('radio', { name: /Mon, Jan 11, 2027/ })).toBeChecked();
});

test('a "yes" still asks the rest, then offers a consultation first', async ({ page }) => {
  await openCheck(page, { isMember: true });
  await answer(page, 'What is your sex?', 'Male');
  await answer(page, QUESTIONS[0] ?? '', 'Yes');
  await answer(page, QUESTIONS[1] ?? '', 'No');
  await answer(page, QUESTIONS[2] ?? '', 'No');

  await expect(heading(page, "Let's talk first")).toBeVisible();
  await expect(page.getByText('30 min · $149')).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Book a consultation', exact: true }),
  ).toHaveAttribute('href', '/book/time?type=fit');
});

test('a guest answers first, then logs in without answering again', async ({ page }) => {
  await openCheck(page, { isMember: false });
  await answer(page, 'What is your sex?', 'Male');
  for (const title of QUESTIONS) await answer(page, title, 'No');
  await expect(heading(page, "You're good to go")).toBeVisible();
  expect(page.url()).not.toMatch(/male|yes|no\b/);

  await page.getByRole('link', { name: 'Pick your start date' }).click();
  await expect(page).toHaveURL('/signup?next=%2Fenroll%2Fcohort');
  await page
    .getByRole('link', { name: /log in/i })
    .first()
    .click();
  await expect(heading(page, 'Log in')).toBeVisible();
  await logIn(page);

  await expect(page).toHaveURL('/enroll/cohort');
  await expect(page.getByRole('radio', { name: /Mon, Jan 11, 2027/ })).toBeVisible();
});
