import { expect, test } from '@playwright/test';

test('searching the courses narrows the list', async ({ page }) => {
  await page.goto('/courses');
  await expect(page).toHaveTitle('Courses | Reclaim Your Health');

  // Video courses only (feedback round 5).
  const grid = page.getByRole('region', { name: 'All courses' });
  await expect(grid.getByRole('heading', { level: 3 })).toHaveCount(2);

  await page.getByRole('searchbox', { name: 'Search courses' }).fill('masterclass');
  await expect(grid.getByRole('heading', { level: 3 })).toHaveCount(1);
  await expect(
    grid.getByRole('heading', { level: 3, name: 'The Stubborn Weight Masterclass' }),
  ).toBeVisible();

  await page.getByRole('searchbox', { name: 'Search courses' }).fill('');
  await expect(grid.getByRole('heading', { level: 3 })).toHaveCount(2);
});
