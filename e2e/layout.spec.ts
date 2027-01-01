import { expect, test, type Locator, type Page } from '@playwright/test';

import { logIn } from './support/log-in';
import { mockIdentityApi } from './support/mock-identity-api';

// App-wide layout rules (CLAUDE.local.md → Pixel-exact and responsive screens): pointer cursors,
// auth screens that fit one viewport, and the UI scaling up on large screens.

async function cursorOf(locator: Locator) {
  return locator.evaluate((element) => getComputedStyle(element).cursor);
}

async function rootFontSize(page: Page) {
  return page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
}

/** How far the page, and the form's column, could scroll on an auth screen. */
async function authOverflow(page: Page) {
  return page.evaluate(() => {
    const frame = document.querySelector<HTMLElement>('[data-fit-viewport]');
    const column = frame?.lastElementChild as HTMLElement | null | undefined;
    return {
      page: document.documentElement.scrollHeight - window.innerHeight,
      column: column ? column.scrollHeight - column.clientHeight : -1,
    };
  });
}

async function openSignedIn(page: Page, path: string) {
  await page.goto('/login');
  await logIn(page);
  await expect(page).toHaveURL('/home');
  await page.goto(path);
}

test.beforeEach(async ({ page }) => {
  await mockIdentityApi(page);
});

test('everything clickable shows the pointer, and unavailable actions say so', async ({ page }) => {
  await page.goto('/login');

  await expect.poll(() => cursorOf(page.getByRole('button', { name: 'Log in' }))).toBe('pointer');
  await expect
    .poll(() => cursorOf(page.getByRole('button', { name: 'Show password' })))
    .toBe('pointer');
  await expect
    .poll(() => cursorOf(page.getByRole('link', { name: 'Forgot password?' })))
    .toBe('pointer');
  await expect
    .poll(() => cursorOf(page.getByRole('button', { name: /Continue with Google/ })))
    .toBe('not-allowed');

  await logIn(page);
  await expect(page).toHaveURL('/home');
  await page.goto('/profile/notifications');
  await expect
    .poll(() =>
      cursorOf(
        page.getByRole('group', { name: 'News and offers' }).getByRole('switch', { name: 'Email' }),
      ),
    )
    .toBe('pointer');
  await expect
    .poll(() => cursorOf(page.getByRole('link', { name: 'Payments & receipts' })))
    .toBe('pointer');

  await page.goto('/profile/payments');
  await expect
    .poll(() => cursorOf(page.getByRole('button', { name: /^Receipt for 12-Week/ })))
    .toBe('pointer');
});

for (const [width, height] of [
  [1440, 900],
  [1366, 768],
  [1536, 730],
] as const) {
  test(`auth screens fit one ${width}×${height} viewport`, async ({ page }) => {
    await page.setViewportSize({ width, height });

    for (const path of ['/login', '/signup', '/forgot-password']) {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      expect(await authOverflow(page), path).toEqual({ page: 0, column: 0 });
    }
  });
}

for (const [width, height] of [
  [1280, 600],
  [1366, 768],
  [1920, 961],
] as const) {
  test(`log in and sign up don't scroll with errors at ${width}×${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/login');
    await page.getByLabel('Email address').fill('nobody@example.com');
    await page.getByRole('textbox', { name: 'Password' }).fill('Wrong-pass-1!');
    await page.getByRole('button', { name: 'Log in', exact: true }).click();
    await expect(page.getByText("We couldn't find that account")).toBeVisible();
    await expect.poll(() => authOverflow(page)).toEqual({ page: 0, column: 0 });

    await page.goto('/signup');
    await page.getByRole('button', { name: 'Send my code' }).click();
    await expect(page.getByLabel('Full name')).toHaveAttribute('aria-invalid', 'true');
    await expect.poll(() => authOverflow(page)).toEqual({ page: 0, column: 0 });
  });
}

test('the UI keeps the design size up to 1920 and scales up only on big monitors', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/login');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  expect(await rootFontSize(page)).toBe(16);

  await page.setViewportSize({ width: 1440, height: 1024 });
  await logIn(page);
  await expect(page).toHaveURL('/home');
  await page.goto('/profile');
  expect(await rootFontSize(page)).toBe(16);

  await page.setViewportSize({ width: 1920, height: 1080 });
  expect(await rootFontSize(page)).toBe(16);

  await page.setViewportSize({ width: 2560, height: 1440 });
  expect(await rootFontSize(page)).toBeCloseTo(21.33, 1);

  await page.setViewportSize({ width: 3840, height: 2160 });
  expect(await rootFontSize(page)).toBe(24);

  await page.setViewportSize({ width: 393, height: 852 });
  expect(await rootFontSize(page)).toBe(16);
});

// Page content has no max width: the side margin is 80px at the 1440 frame, 5% at 1920 and 10%
// at 3440 (ultrawide), like the coaching site.
const PAGE_GUTTERS = [
  { width: 1440, height: 1024, gutter: 80 },
  { width: 1920, height: 1080, gutter: 96 },
  { width: 3440, height: 1440, gutter: 344 },
] as const;
const GUTTER_TOLERANCE = 2;

async function expectPageGutter(page: Page, gutter: number) {
  const box = await page.getByRole('heading', { level: 1 }).first().boundingBox();
  // A heading can sit a pixel off its column (glyph side bearing, sub-pixel rounding).
  expect(Math.abs((box?.x ?? 0) - gutter)).toBeLessThanOrEqual(GUTTER_TOLERANCE);
  const fits = await page.evaluate(
    () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
  );
  expect(fits).toBe(true);
}

test('marketing and portal pages fill wide screens with a growing side margin', async ({
  page,
}) => {
  for (const { width, height, gutter } of PAGE_GUTTERS) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expectPageGutter(page, gutter);
  }

  await openSignedIn(page, '/home');
  // Measure the loaded page: the loading skeleton's heading is swapped out mid-measurement.
  await expect(page.getByRole('heading', { level: 1, name: 'Welcome, Jane' })).toBeVisible();
  for (const { width, height, gutter } of PAGE_GUTTERS) {
    await page.setViewportSize({ width, height });
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
    await expectPageGutter(page, gutter);
  }
});

test('billing history stacks its rows until the card is wide enough for the table', async ({
  page,
}) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await openSignedIn(page, '/profile/payments');
  const receipt = page.getByRole('button', { name: /^Receipt for 12-Week/ });
  await receipt.scrollIntoViewIfNeeded();
  const box = await receipt.boundingBox();
  expect(box && box.x + box.width).toBeLessThanOrEqual(768);
  const fits = await page.evaluate(
    () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
  );
  expect(fits).toBe(true);
});

/** The left edge of the header's logo and of the page's h1, in px. */
async function edges(page: Page) {
  const logo = await page.locator('header a').first().boundingBox();
  const title = await page.getByRole('heading', { level: 1 }).first().boundingBox();
  return [Math.round(logo?.x ?? -1), Math.round(title?.x ?? -2)];
}

test('the header lines up with the page, on the site and in the portal', async ({ page }) => {
  // Nine pages and a sign-in.
  test.slow();
  for (const width of [1024, 1440, 2560]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ['/', '/about', '/courses']) {
      await page.goto(path);
      const [logo, title] = await edges(page);
      expect(logo, `${path} at ${width}px`).toBe(title);
    }
  }

  await page.setViewportSize({ width: 1440, height: 900 });
  await openSignedIn(page, '/home');
  await expect(page.getByRole('heading', { level: 1, name: 'Welcome, Jane' })).toBeVisible();
  const [logo, title] = await edges(page);
  expect(logo).toBe(title);
});
