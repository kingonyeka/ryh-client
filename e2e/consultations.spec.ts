import { expect, test, type Page } from '@playwright/test';

import { consultationAnswers, NEXT_ID } from '../src/features/consultations/test-answers';
import { makeIntake } from '../src/features/consultations/test-data';
import { logIn } from './support/log-in';
import { CORS_HEADERS, mockIdentityApi } from './support/mock-identity-api';
import { mockPortalApi } from './support/mock-portal-api';

// Consultations and My calendar (references/dashboard/plan.md, slice 2), against a faked API.

async function openHome(page: Page) {
  await mockIdentityApi(page);
  await mockPortalApi(page, consultationAnswers(new Date()));
  await page.goto('/login');
  await logIn(page);
  await expect(page).toHaveURL('/home');
}

test("a member finds their next consultation and answers Dr. Dieter's questions", async ({
  page,
}) => {
  await openHome(page);
  const sent: unknown[] = [];
  await page.route(`**/v1/bookings/${NEXT_ID}/intake`, (route) => {
    if (route.request().method() !== 'PUT') return route.fallback();
    const body = route.request().postDataJSON() as {
      answers: { questionId: string; value: string }[];
      submit?: boolean;
    };
    sent.push(body);
    const intake = makeIntake();
    const questions = intake.questions.map((question) =>
      question.id === 'q-meds' ? { ...question, answer: 'no' } : question,
    );
    return route.fulfill({
      status: 200,
      headers: { ...CORS_HEADERS, 'content-type': 'application/json' },
      body: JSON.stringify({
        ...intake,
        questions,
        submittedAt: body.submit ? new Date().toISOString() : null,
      }),
    });
  });

  await page.getByRole('link', { name: 'Consultations', exact: true }).first().click();
  await expect(page).toHaveURL('/consultations');
  await page.getByRole('link', { name: 'Details of your next consultation' }).click();
  await expect(page).toHaveURL(`/consultations/${NEXT_ID}`);

  const card = page.getByRole('region', { name: 'Before your visit' });
  // The label is the tap area, over the circle itself.
  await card.getByText('No', { exact: true }).click();
  await expect(card.getByRole('radio', { name: 'No' })).toBeChecked();
  await expect(card.getByText('2 of 4 done')).toBeVisible();
  await card.getByRole('button', { name: 'Send to Dr. Dieter' }).click();
  await expect(card.getByText(/You can change your answers until the call starts/)).toBeVisible();
  expect(sent).toEqual([
    { answers: [{ questionId: 'q-meds', value: 'no' }] },
    { answers: [], submit: true },
  ]);
});

test('a member reads what Dr. Dieter recommended after a call', async ({ page }) => {
  await openHome(page);
  await page.goto('/consultations');

  await page
    .getByRole('region', { name: 'Completed' })
    .getByRole('link', { name: /^Details of/ })
    .click();

  await expect(
    page.getByRole('region', { name: "Dr. Dieter's recommendations" }).getByRole('listitem'),
  ).toHaveCount(3);
});

test('the calendar keeps its view and month on a refresh', async ({ page }) => {
  await openHome(page);
  await page.getByRole('link', { name: 'My calendar' }).click();
  await expect(page.getByRole('region', { name: 'Today' })).toContainText('Week 3');

  const calendar = page.getByRole('region', { name: 'Calendar', exact: true });
  const thisMonth = await calendar.getByRole('heading', { level: 2 }).textContent();
  await calendar.getByRole('button', { name: 'Next month' }).click();
  await expect(calendar.getByRole('heading', { level: 2 })).not.toHaveText(thisMonth ?? '');
  await calendar.getByText('List', { exact: true }).click();
  await expect(page).toHaveURL(/\/calendar\?date=\d{4}-\d{2}-01&view=list$/);

  const nextMonth = await calendar.getByRole('heading', { level: 2 }).textContent();
  await page.reload();
  await expect(calendar.getByRole('heading', { level: 2 })).toHaveText(nextMonth ?? '');
  await expect(calendar.getByRole('radio', { name: 'List' })).toBeChecked();
});

test('every tab fits in the bottom bar on the narrowest phones', async ({ page }) => {
  await openHome(page);
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/consultations');

  const messages = page
    .getByRole('navigation', { name: 'Main' })
    .last()
    .getByRole('link', { name: 'Messages' });
  await expect(messages).toBeInViewport({ ratio: 1 });
});
