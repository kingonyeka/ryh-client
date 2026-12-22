import { expect, test } from '@playwright/test';

test('the coaching page shows the program and the next cohort', async ({ page }) => {
  await page.goto('/coaching');

  await expect(page).toHaveTitle('The 12-Week Metabolic Reset | Reclaim Your Health');
  await expect(
    page.getByRole('heading', { level: 1, name: 'The 12-Week Metabolic Reset' }),
  ).toBeVisible();
  await expect(
    page.getByRole('complementary', { name: 'Next cohort' }).getByText('12 places per cohort'),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { level: 2, name: '12 places. 12 weeks. One physician.' }),
  ).toBeVisible();
  // The cohort card is the hero's one way to join; Dr. Dieter sits where the buttons were.
  await expect(page.getByRole('link', { name: /Book a Fit Consultation/ })).toHaveCount(0);
  await expect(page.getByText('Led by Dr. Dieter Wefuan, MD')).toBeVisible();
});

test('View the 12-week program jumps to the modules, whose weeks open', async ({ page }) => {
  await page.goto('/coaching');

  await page.getByRole('link', { name: 'View the 12-week program' }).click();
  await expect(page).toHaveURL('/coaching#modules');
  await expect(
    page.getByRole('heading', { level: 2, name: 'Twelve modules. Twelve questions.' }),
  ).toBeInViewport();

  const week = page.getByRole('button', { name: 'W4 Feed the Garden' });
  await week.click();
  await expect(week).toHaveAttribute('aria-expanded', 'true');
  await expect(
    page.getByText('What kind of environment am I creating inside my gut?'),
  ).toBeVisible();

  const question = page.getByRole('button', { name: 'Is the Complete Course really included?' });
  await question.click();
  await expect(question).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByText(/all 55 lessons, at no extra cost/)).toBeVisible();
});
