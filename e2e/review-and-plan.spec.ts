import { expect, test, type Page } from '@playwright/test';

import { consultationAnswers, PAST_ID } from '../src/features/consultations/test-answers';
import type { Report } from '../src/features/reports/schemas';
import { logIn } from './support/log-in';
import { mockIdentityApi } from './support/mock-identity-api';
import { mockPortalApi } from './support/mock-portal-api';
import { mockReviewPlanApi } from './support/mock-review-plan-api';

// Rating a visit and "Add to my plan" (references/dashboard/plan.md, slice 8) against a faked
// API that keeps what's saved.

/** Midday in New York (playwright.config's zone), so "today" is the same day for the answers. */
function middayInNewYork() {
  const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date());
  return new Date(`${day}T17:00:00Z`);
}

/** Click the drawn star or square, as a person would. */
async function pick(page: Page, name: string) {
  const radio = page.getByRole('radio', { name, exact: true });
  await page.locator('label').filter({ has: radio }).click();
  await expect(radio).toBeChecked();
}

async function signIn(page: Page) {
  const now = middayInNewYork();
  await page.clock.install({ time: now });
  const answers = consultationAnswers(now);
  await mockIdentityApi(page);
  await mockPortalApi(page, answers);
  await mockReviewPlanApi(page, answers['/reports/rep-1'] as Report, now);
  await page.goto('/login');
  await logIn(page);
  await expect(page).toHaveURL('/home');
}

test('a member rates a visit, shares it and can edit it later', async ({ page }) => {
  await signIn(page);
  await page.goto(`/consultations/${PAST_ID}`);

  await page.getByRole('link', { name: 'Rate your consultation' }).click();
  await expect(page).toHaveURL(`/consultations/${PAST_ID}/review`);
  await expect(
    page.getByRole('heading', { level: 1, name: 'How was your consultation with Dr. Dieter?' }),
  ).toBeVisible();

  // The stars and the 0–10 squares are radios inside the label drawn over them.
  await pick(page, '5 stars');
  await expect(page.getByText('Excellent')).toBeVisible();
  // The label carries the checkbox's hit area, so click it as a person would.
  await page.getByText('Listened to me', { exact: true }).click();
  await page.getByRole('textbox', { name: /Anything you’d like to add/ }).fill('Clear and kind.');
  await page.getByRole('button', { name: /Continue/ }).click();

  await expect(
    page.getByRole('heading', { level: 1, name: 'Would you recommend Reclaim to a friend?' }),
  ).toBeVisible();
  await pick(page, '9');
  await page.getByRole('switch', { name: 'Share your words?' }).click();
  const preview = page.getByRole('complementary', { name: /Live preview/ });
  await expect(preview.getByText('“Clear and kind.”')).toBeVisible();
  await expect(preview.getByText('Jane T.')).toBeVisible();
  await page.getByRole('button', { name: /Submit review/ }).click();

  await expect(page.getByRole('heading', { level: 1, name: 'Thank you, Jane!' })).toBeVisible();
  await expect(page.getByText('Shared as Jane T.')).toBeVisible();
  await expect(page.getByText('Would recommend · 9/10')).toBeVisible();

  await page.goto(`/consultations/${PAST_ID}`);
  await expect(page.getByRole('link', { name: 'Edit your review' })).toBeVisible();
});

test('a poor rating goes straight to the care team', async ({ page }) => {
  await signIn(page);
  await page.goto(`/consultations/${PAST_ID}/review?stars=2`);

  await expect(page.getByRole('group', { name: 'What could be better?' })).toBeVisible();
  await expect(
    page.getByRole('checkbox', { name: 'Ask the care team to contact me' }),
  ).toBeChecked();
  await page.getByText('Video or sound issues', { exact: true }).click();
  await page.getByRole('button', { name: /Send feedback/ }).click();

  await expect(
    page.getByRole('heading', { level: 1, name: 'Thanks for telling us' }),
  ).toBeVisible();
  await expect(
    page.getByText('By message or phone ending 2290, whichever suits you'),
  ).toBeVisible();
});

test('a member adds a recommendation to their plan and ticks it on Home', async ({ page }) => {
  await signIn(page);
  await page.goto(`/consultations/${PAST_ID}`);
  const plan = page.getByRole('region', { name: "Dr. Dieter's recommendations" });

  await plan.getByRole('button', { name: 'Add to my plan (Lights out by 10:30 PM)' }).click();
  const dialog = page.getByRole('dialog', { name: 'Add to your plan' });
  await expect(
    dialog.getByText('A daily to-do appears in Today on your Home screen.'),
  ).toBeVisible();
  await dialog.getByRole('button', { name: 'Add to my plan' }).click();

  await expect(page.getByText('Added to your plan')).toBeVisible();
  await expect(plan.getByText('In your plan', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(
    plan.getByRole('button', { name: 'Add to my plan (Lights out by 10:30 PM)' }),
  ).toBeVisible();

  await plan.getByRole('button', { name: 'Add to my plan (Lights out by 10:30 PM)' }).click();
  await dialog.getByRole('button', { name: 'Add to my plan' }).click();
  await page.getByRole('button', { name: 'View my plan' }).click();
  await expect(page).toHaveURL('/home#today');

  const todo = page.getByRole('checkbox', { name: /Lights out by 10:30 PM/ });
  await expect(todo).not.toBeChecked();
  // The tick shows as soon as the cache is updated, a moment after the click.
  await todo.click();
  await expect(todo).toBeChecked();
});
