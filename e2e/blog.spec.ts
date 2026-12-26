import { expect, test } from '@playwright/test';

import { CORS_HEADERS } from './support/mock-identity-api';

// The journal is read on the server, so the browser can't be given a fake API: these run against
// a real ryh-api with its demo posts (references/local-backend.md), and are skipped without one.
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000/v1';

test.beforeEach(async ({ request }) => {
  const answer = await request.get(`${API_URL}/blog/posts?limit=1`).catch(() => null);
  test.skip(
    !answer?.ok(),
    'Needs ryh-api with the demo blog posts: the blog is read on the server',
  );
});

test('the journal filters by topic and search, and opens a post', async ({ page }) => {
  await page.goto('/blog');
  await expect(page).toHaveTitle('The Reclaim Journal | Reclaim Your Health');
  await expect(
    page.getByRole('heading', {
      level: 1,
      name: 'Plain answers about blood sugar, food and energy.',
    }),
  ).toBeVisible();
  await expect(
    page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Blog' }),
  ).toHaveAttribute('aria-current', 'page');

  const topics = page.getByRole('navigation', { name: 'Topics' });
  await topics.getByRole('link', { name: /^Food \d+$/ }).click();
  await expect(page).toHaveURL(/\/blog\?category=Food$/);
  await expect(page.getByRole('heading', { level: 2, name: 'Food' })).toBeVisible();
  await expect(topics.getByRole('link', { name: /^Food \d+$/ })).toHaveAttribute(
    'aria-current',
    'page',
  );

  const search = page.getByRole('searchbox', { name: 'Search the journal' });
  await search.fill('a1c');
  await search.press('Enter');
  await expect(page).toHaveURL(/\/blog\?q=a1c$/);
  await expect(page.getByRole('heading', { level: 2, name: 'Results for “a1c”' })).toBeVisible();

  await page.getByRole('link', { name: 'How to read your A1c result' }).click();
  await expect(page).toHaveURL(/\/blog\/how-to-read-your-a1c-result$/);
  await expect(
    page.getByRole('heading', { level: 1, name: 'How to read your A1c result' }),
  ).toBeVisible();
  // Still "Blog" in the header on the post.
  await expect(
    page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Blog' }),
  ).toHaveAttribute('aria-current', 'page');

  await page
    .getByRole('navigation', { name: 'Breadcrumb' })
    .getByRole('link', { name: 'Blog' })
    .click();
  await expect(page).toHaveURL(/\/blog$/);
});

test('a post answers "Was this helpful?" and opens Chelsea with its questions', async ({
  page,
}) => {
  await page.goto('/blog/how-to-read-your-a1c-result');

  await page.getByRole('button', { name: 'Yes' }).click();
  await expect(page.getByText('Thanks for telling us.')).toBeVisible();

  // The demo posts place the box with [[ask-chelsea]].
  await page
    .getByRole('complementary', { name: 'Ask Chelsea' })
    .getByRole('button', { name: 'Ask Chelsea' })
    .click();
  await expect(page.getByRole('region', { name: 'About this post' })).toBeVisible();
});

test('an unknown post says so and leads back to the journal', async ({ page }) => {
  // Streamed behind the loading skeleton, so the status is 200 with a noindex tag, not 404.
  await page.goto('/blog/no-such-post');
  await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute('content', /noindex/);
  await expect(page.getByRole('heading', { level: 1, name: 'This post isn’t here' })).toBeVisible();
  await page.getByRole('link', { name: 'Back to the journal' }).click();
  await expect(page).toHaveURL(/\/blog$/);
});

test('the Sunday read card signs up from the journal', async ({ page }) => {
  // The sign-up goes from the browser, so it's faked: no test address joins a real list.
  const sent: unknown[] = [];
  await page.route('**/v1/newsletter/subscribe', async (route) => {
    if (route.request().method() === 'OPTIONS') {
      return route.fulfill({ status: 204, headers: CORS_HEADERS });
    }
    sent.push(route.request().postDataJSON());
    return route.fulfill({
      status: 202,
      headers: { ...CORS_HEADERS, 'content-type': 'application/json' },
      body: JSON.stringify({ status: 'check_your_email' }),
    });
  });
  await page.goto('/blog');

  const card = page.getByRole('region', { name: 'One short, practical read every Sunday.' });
  await card.getByRole('textbox', { name: 'Your email' }).fill('test@example.com');
  await card.getByRole('button', { name: 'Subscribe' }).click();

  await expect(card.getByText('Check your inbox to confirm.')).toBeVisible();
  expect(sent).toEqual([{ email: 'test@example.com', source: 'blog' }]);
  await expect(
    page.getByRole('complementary', { name: 'Talk to a doctor about your numbers' }),
  ).toBeVisible();
});
