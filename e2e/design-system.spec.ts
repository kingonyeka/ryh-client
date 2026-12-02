import { expect, test } from '@playwright/test';

// CI serves a production build (`pnpm start`), where /design-system answers 404 on purpose.
test.skip(!!process.env.CI, 'The design system preview only exists in development builds');

test('the design system preview shows tokens and components in light and dark', async ({
  page,
}) => {
  await page.goto('/design-system');

  await expect(page).toHaveTitle('Design system | Reclaim Your Health');
  await expect(page.getByRole('heading', { level: 1, name: 'Design system' })).toBeVisible();

  const dark = page.getByRole('region', { name: 'Dark sample card' });
  await expect(dark).toBeVisible();
  // The dark card really is dark: its background is navy, not white.
  await expect(dark).not.toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await expect(page.getByRole('region', { name: 'Light sample card' })).toHaveCSS(
    'background-color',
    'rgb(255, 255, 255)',
  );
});
