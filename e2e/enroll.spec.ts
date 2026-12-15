import { expect, test, type Page } from '@playwright/test';

import { logIn } from './support/log-in';
import { mockCoachingApi } from './support/mock-coaching-api';
import { mockIdentityApi } from './support/mock-identity-api';

// Joining the 12-week program (references/dashboard/plan.md, slice 0): a signed-in member answers
// the safety check before picking a start date, against a faked API.

const QUESTIONS = [
  'Are you pregnant or breastfeeding?',
  'Are you under 18?',
  'Have you ever had an eating disorder?',
  'Have you had surgery in the last 3 months?',
] as const;

async function openEnrollment(page: Page) {
  await mockIdentityApi(page);
  await mockCoachingApi(page);
  await page.goto('/login');
  await logIn(page);
  await expect(page).toHaveURL('/home');
  await page.goto('/enroll/cohort');
  await expect(page).toHaveURL('/enroll/check');
  await expect(page.getByRole('heading', { level: 1, name: 'Before you start' })).toBeVisible();
}

async function answer(page: Page, yesTo?: string) {
  for (const question of QUESTIONS) {
    await page
      .getByRole('radiogroup', { name: question })
      .getByText(question === yesTo ? 'Yes' : 'No', { exact: true })
      .click();
  }
}

test('a member answers the safety check, then picks a start date', async ({ page }) => {
  await openEnrollment(page);

  await answer(page);
  const sent = page.waitForRequest(
    (request) => request.method() === 'POST' && request.url().endsWith('/coaching/screening'),
  );
  await page.getByRole('button', { name: 'Continue' }).click();

  expect((await sent).postDataJSON()).toEqual({
    answers: {
      pregnantOrBreastfeeding: false,
      under18: false,
      eatingDisorder: false,
      recentSurgery: false,
    },
  });
  await expect(page).toHaveURL('/enroll/cohort');
  await expect(page.getByRole('radio', { name: /Mon, Jan 11, 2027/ })).toBeChecked();
});

test('a "yes" offers a Fit Consultation first, or another go', async ({ page }) => {
  await openEnrollment(page);

  await answer(page, 'Have you had surgery in the last 3 months?');
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(page.getByRole('heading', { name: "Let's talk first" })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Book a Fit Consultation' })).toHaveAttribute(
    'href',
    '/book/time?type=fit',
  );

  await page.getByRole('button', { name: 'Change my answers' }).click();
  await answer(page);
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page).toHaveURL('/enroll/cohort');
});
