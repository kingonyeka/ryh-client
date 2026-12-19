import { expect, test } from '@playwright/test';

import { mockCheckoutApi } from './support/mock-checkout-api';

// From the landing page into the assessment, as a guest, against a faked API whose shapes follow
// references/api-reference.md → Health assessment. The rest of the questions, the review and the
// profile are covered by their unit tests.

test('the landing page starts the free assessment and saves the first answer', async ({ page }) => {
  await mockCheckoutApi(page);
  await page.goto('/');

  // The hero's: every assessment button now has the same words (feedback round 5).
  await page.getByRole('link', { name: 'Take the free assessment' }).first().click();
  await expect(page).toHaveURL('/assessment');

  await page.getByRole('button', { name: /^Start assessment/ }).click();
  await expect(page).toHaveURL('/assessment/main-goal');
  await expect(
    page.getByRole('heading', { level: 1, name: "What's your main goal?" }),
  ).toBeVisible();

  const save = page.waitForRequest(
    (request) => request.method() === 'PUT' && request.url().endsWith('/answers/main_goal'),
  );
  await page.getByText('Lose weight and keep it off').click();
  expect((await save).postDataJSON()).toEqual({ value: 'lose_weight' });
  await expect(page.getByText('Saved')).toBeVisible();

  await page.getByRole('button', { name: /^Continue/ }).click();
  await expect(page).toHaveURL('/assessment/body');
});
