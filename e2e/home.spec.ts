import { expect, test } from '@playwright/test';

test('the landing page leads to sign-up', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Reclaim Your Health');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Feel lighter. Live fuller.' }),
  ).toBeVisible();
  await expect(page.getByRole('region', { name: 'What members are saying' })).toBeVisible();

  await page.getByRole('link', { name: 'Create an Account' }).click();

  await expect(page).toHaveURL('/signup');
  await expect(page.getByRole('heading', { level: 1, name: 'Create your account' })).toBeVisible();
});

test('the six drivers can be explored from the list and the arrows', async ({ page }) => {
  await page.goto('/');
  const drivers = page.getByRole('region', { name: 'Six things that decide your weight.' });

  await drivers.getByRole('tab', { name: /Sleep & stress/ }).click();
  await expect(drivers.getByRole('heading', { level: 3, name: 'Sleep & stress' })).toBeVisible();
  await expect(drivers.getByText('Waking up tired')).toBeVisible();

  await drivers.getByRole('button', { name: 'Next driver' }).click();
  await expect(drivers.getByRole('heading', { level: 3, name: 'Muscle & movement' })).toBeVisible();
  await expect(drivers.getByRole('tab', { name: /Muscle & movement/ })).toHaveAttribute(
    'aria-selected',
    'true',
  );

  await drivers.getByRole('button', { name: 'Previous driver' }).click();
  await expect(drivers.getByRole('heading', { level: 3, name: 'Sleep & stress' })).toBeVisible();
});

test('the coaching teaser leads to the coaching page; stories all fit on desktop', async ({
  page,
}) => {
  await page.goto('/');

  const stories = page.getByRole('region', { name: 'Real people. Real lives.' });
  await expect(stories.getByRole('figure')).toHaveCount(3);
  await expect(stories.getByRole('button', { name: 'Next stories' })).toHaveAttribute(
    'aria-disabled',
    'true',
  );

  await page
    .getByRole('region', { name: 'A coaching, not a diet.' })
    .getByRole('link', { name: 'Explore the coaching' })
    .click();
  await expect(page).toHaveURL('/coaching');
});

test('the FAQ opens answers and the closing band leads to the program', async ({ page }) => {
  await page.goto('/');

  const question = page.getByRole('button', { name: 'Will this replace my medication?' });
  await expect(question).toHaveAttribute('aria-expanded', 'false');
  await question.click();
  await expect(page.getByText(/works alongside the care you already have/)).toBeVisible();

  await page
    .getByRole('region', { name: 'Start with what your body is telling you.' })
    .getByRole('link', { name: 'See the 12-week program' })
    .click();
  await expect(page).toHaveURL('/coaching');
});

test('the header and footer reach every public page and sign in', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'About' }).click();
  await expect(page).toHaveURL('/about');
  await expect(page).toHaveTitle('About | Reclaim Your Health');
  await expect(
    page.getByRole('heading', { level: 1, name: /We help people understand their bodies/ }),
  ).toBeVisible();
  await expect(
    page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'About' }),
  ).toHaveAttribute('aria-current', 'page');

  await page
    .getByRole('navigation', { name: 'Footer' })
    .getByRole('link', { name: 'Medical disclaimer' })
    .click();
  await expect(page).toHaveURL('/medical-disclaimer');
  await expect(page.getByRole('heading', { level: 1, name: 'Medical disclaimer' })).toBeVisible();

  await page.getByRole('link', { name: 'Sign in' }).click();
  await expect(page).toHaveURL('/login');
});

test('on small screens the header links are behind a menu', async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 852 });
  await page.goto('/');

  const menu = page.getByRole('button', { name: 'Menu' });
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeHidden();
  await menu.click();
  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('link', { name: 'Courses' })
    .click();

  await expect(page).toHaveURL('/courses');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Learn at your own pace.' }),
  ).toBeVisible();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
});

test('health endpoint responds', async ({ request }) => {
  const res = await request.get('/api/health');
  expect(res.ok()).toBeTruthy();
  expect(await res.json()).toEqual({ status: 'ok' });
});
