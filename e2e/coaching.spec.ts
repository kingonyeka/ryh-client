import { expect, test } from '@playwright/test';

test('the coaching page shows the program and the next cohort', async ({ page }) => {
  await page.goto('/coaching');

  await expect(page).toHaveTitle('The 12-Week Metabolic Reset | Reclaim Your Health');
  await expect(
    page.getByRole('heading', { level: 1, name: 'The 12-Week Metabolic Reset' }),
  ).toBeVisible();
  await expect(
    page.getByRole('complementary', { name: 'Next cohort' }).getByText('8 of 12 places taken'),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { level: 2, name: '12 places. 12 weeks. One physician.' }),
  ).toBeVisible();
});

test('See the 12-week program jumps to the modules, and the FAQ opens answers', async ({
  page,
}) => {
  await page.goto('/coaching');

  await page.getByRole('link', { name: 'See the 12-week program' }).click();
  await expect(page).toHaveURL('/coaching#modules');
  await expect(
    page.getByRole('heading', { level: 2, name: 'Twelve modules. One question each.' }),
  ).toBeInViewport();

  const question = page.getByRole('button', { name: 'Is the Complete Course really included?' });
  await question.click();
  await expect(question).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByText(/all 55 lessons, at no extra cost/)).toBeVisible();
});
