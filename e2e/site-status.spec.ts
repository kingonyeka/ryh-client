import { expect, test, type Page } from '@playwright/test';

import { CORS_HEADERS } from './support/mock-identity-api';

// The admin app's site status (GET /v1/platform/status, references/api-reference.md → Site
// settings and content): announcements above the header, and maintenance mode. Against a faked API.

type Status = Record<string, unknown>;

const NONE: Status = {
  maintenance: { enabled: false, message: null, endsAt: null },
  announcements: [],
  flags: {},
};

async function mockStatus(page: Page, status: () => Status) {
  await page.route('**/v1/platform/status', (route) =>
    route.fulfill({
      status: 200,
      headers: { ...CORS_HEADERS, 'content-type': 'application/json' },
      body: JSON.stringify(status()),
    }),
  );
}

test('an announcement shows above the header until it is dismissed', async ({ page }) => {
  await mockStatus(page, () => ({
    ...NONE,
    announcements: [
      {
        id: 'ann-1',
        title: 'New cohort opens Jan 6',
        message: 'Places are limited.',
        level: 'info',
        linkLabel: 'See dates',
        linkUrl: '/coaching',
        dismissible: true,
        startsAt: '2026-12-12T09:00:00.000Z',
        endsAt: null,
      },
    ],
  }));
  await page.goto('/');

  const bar = page.getByRole('region', { name: 'Announcements' });
  await expect(bar).toContainText('New cohort opens Jan 6 Places are limited.');
  await bar.getByRole('link', { name: 'See dates' }).click();
  await expect(page).toHaveURL('/coaching');

  await bar.getByRole('button', { name: 'Dismiss: New cohort opens Jan 6' }).click();
  await expect(bar).toBeHidden();
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Announcements' })).toBeHidden();
});

test("maintenance mode says we'll be right back, and the site returns after it", async ({
  page,
}) => {
  let isDown = true;
  await mockStatus(page, () =>
    isDown
      ? {
          ...NONE,
          maintenance: { enabled: true, message: 'Moving to a faster server.', endsAt: null },
        }
      : NONE,
  );
  await page.goto('/about');

  await expect(page.getByRole('heading', { level: 1, name: "We'll be right back" })).toBeVisible();
  await expect(page.getByText('Moving to a faster server.')).toBeVisible();

  isDown = false;
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByRole('heading', { level: 1, name: "We'll be right back" })).toBeHidden();
  await expect(page).toHaveTitle('About | Reclaim Your Health');
});
