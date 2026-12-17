import { expect, test, type Page } from '@playwright/test';

import { NEW_MEMBER, nextVisitAnswers, visitSoonAnswers } from '../src/features/portal/test-data';
import { TEST_ACCOUNT } from '../src/test/account';
import { logIn } from './support/log-in';
import { CORS_HEADERS, mockIdentityApi } from './support/mock-identity-api';
import { mockPortalApi } from './support/mock-portal-api';

// The product tour (references/tour/plan.md), against a faked API that remembers it was done.

async function openHome(page: Page, answers: Record<string, unknown>) {
  const account = { ...TEST_ACCOUNT, tour: { completedAt: null as string | null } };
  const saved: string[] = [];
  await mockIdentityApi(page);
  await mockPortalApi(page, { ...answers, '/account/me': account });
  await page.route('**/v1/account/tour', (route) => {
    if (route.request().method() !== 'POST') return route.fallback();
    account.tour.completedAt = new Date().toISOString();
    saved.push(account.tour.completedAt);
    return route.fulfill({
      status: 200,
      headers: { ...CORS_HEADERS, 'content-type': 'application/json' },
      body: JSON.stringify(account),
    });
  });
  await page.goto('/login');
  await logIn(page);
  await expect(page).toHaveURL('/home');
  return saved;
}

const next = (page: Page) => page.getByRole('button', { name: 'Next', exact: true }).click();
const step = (page: Page, name: string) => page.getByRole('dialog', { name });

for (const [device, viewport] of [
  ['a laptop', { width: 1366, height: 768 }],
  ['a phone', { width: 393, height: 852 }],
] as const) {
  test(`a new member takes the tour once on ${device}, and can replay it`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const saved = await openHome(page, nextVisitAnswers(new Date()));

    await page.getByRole('button', { name: 'Start the tour' }).click();
    for (const title of [
      'Your consultations',
      'Learn at your own pace',
      '12-week coaching with Dr. Dieter',
      'Everything on one calendar',
    ]) {
      await expect(step(page, title)).toBeVisible();
      await expect(page.getByTestId('tour-highlight')).toBeInViewport();
      await expect(page.getByRole('button', { name: 'Next', exact: true })).toBeInViewport({
        ratio: 1,
      });
      await next(page);
    }
    await expect(step(page, 'Your health records')).toBeVisible();
    await page.getByRole('button', { name: 'Finish' }).click();
    await page.getByRole('button', { name: 'Start exploring' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect.poll(() => saved.length).toBe(1);

    await page.reload();
    await expect(page.getByText('Your next consultation')).toBeVisible();
    await expect(page.getByRole('dialog')).toHaveCount(0);

    await page.goto('/reports');
    await page.getByRole('button', { name: 'Jane, account menu' }).click();
    await page.getByRole('menuitem', { name: 'Help & tour' }).click();
    await expect(page).toHaveURL('/home');
    await expect(step(page, 'Welcome to Reclaim, Jane')).toBeVisible();
    await page.getByRole('button', { name: 'Skip for now' }).click();
    expect(saved).toHaveLength(1);
  });
}

test('a brand-new member leaves part-way with the keyboard', async ({ page }) => {
  const saved = await openHome(page, NEW_MEMBER);

  await page.getByRole('button', { name: 'Start the tour' }).click();
  await expect(step(page, 'Your consultations')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(step(page, 'Skip the tour?')).toBeVisible();
  await page.getByRole('button', { name: 'Skip tour' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect.poll(() => saved.length).toBe(1);
});

test('the tour never covers a call that is about to start', async ({ page }) => {
  await openHome(page, visitSoonAnswers(new Date()));

  await expect(page.getByRole('link', { name: 'Join now' })).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
});
