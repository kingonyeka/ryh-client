import { readFile } from 'node:fs/promises';

import { expect, test, type Page } from '@playwright/test';

import { makeMemberBooking } from '../src/features/consultations/test-data';
import { NO_NOTES } from '../src/features/notes/test-data';
import { COURSE_ONLY, NEW_MEMBER } from '../src/features/portal/test-data';
import { logIn } from './support/log-in';
import { mockIdentityApi } from './support/mock-identity-api';
import { mockNotesApi } from './support/mock-notes-api';
import { mockPortalApi } from './support/mock-portal-api';

// My notes (references/notes/plan.md, slice 1) against a faked API that keeps what's written.

const DAY_MS = 24 * 60 * 60_000;

async function signIn(page: Page) {
  await page.goto('/login');
  await logIn(page);
  await expect(page).toHaveURL('/home');
}

async function openNotes(page: Page) {
  await mockIdentityApi(page);
  await mockPortalApi(page, {
    ...COURSE_ONLY,
    '/bookings': {
      upcoming: [],
      past: [
        makeMemberBooking({
          id: 'bk-past',
          startsAt: new Date(Date.now() - 4 * DAY_MS).toISOString(),
          visit: { state: 'completed' },
        }),
      ],
    },
  });
  await mockNotesApi(page);
  await signIn(page);
  await page.getByRole('button', { name: 'Jane, account menu' }).click();
  await page.getByRole('menuitem', { name: 'My notes' }).click();
  await expect(page).toHaveURL('/notes');
  await expect(page.getByRole('heading', { level: 1, name: 'My notes' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'All · 10' })).toBeVisible();
}

test('a member writes a note about their consultation, finds it, changes it and deletes it', async ({
  page,
}) => {
  await openNotes(page);

  await page.getByRole('button', { name: 'New note' }).click();
  const dialog = page.getByRole('dialog', { name: 'New note' });
  await expect(dialog.getByRole('combobox', { name: 'Which consultation?' })).toHaveValue(
    'bk-past',
  );
  await dialog.getByLabel('Your note').fill('Is it OK to walk before breakfast?');
  await dialog.getByRole('button', { name: 'Save note' }).click();
  await expect(page.getByRole('button', { name: 'All · 11' })).toBeVisible();

  await page.getByRole('searchbox', { name: 'Search your notes' }).fill('breakfast');
  await expect(page.getByText('1 note matches “breakfast”')).toBeVisible();
  await page.getByRole('button', { name: /^Open note/ }).click();

  const drawer = page.getByRole('dialog', { name: 'Consultation note' });
  await drawer.getByLabel('Your note').fill('Walk before breakfast: ask Dr. Dieter.');
  // Esc asks first, and keeps the text.
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Keep writing' }).click();
  await drawer.getByRole('button', { name: 'Save changes' }).click();
  await expect(drawer).toBeHidden();
  await expect(
    page
      .getByRole('listitem')
      .getByText(/^Walk before breakfast/)
      .first(),
  ).toBeVisible();

  await page.getByRole('button', { name: /^More options for “Walk before/ }).click();
  await page.getByRole('menuitem', { name: 'Delete' }).click();
  await page
    .getByRole('dialog', { name: 'Delete this note?' })
    .getByRole('button', { name: 'Delete' })
    .click();
  await expect(page.getByText('No notes match “breakfast”')).toBeVisible();
  await page.getByRole('button', { name: 'Clear search' }).click();
  await expect(page.getByRole('button', { name: 'All · 10' })).toBeVisible();
});

test('the tab and the open note stay after a refresh, and the notes download', async ({ page }) => {
  await openNotes(page);

  await page.getByRole('button', { name: 'Consultations · 3' }).click();
  await expect(page).toHaveURL('/notes?source=consultations');
  await page.getByRole('button', { name: /^Open note.*Repeat the A1c/ }).click();
  await expect(page).toHaveURL('/notes?source=consultations&note=v-1');
  await page.reload();
  const drawer = page.getByRole('dialog', { name: 'Consultation note' });
  await drawer.getByRole('button', { name: /^2 more notes from this call/ }).click();
  await expect(page.getByRole('heading', { name: /^Fit Consultation/ })).toBeFocused();

  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download all' }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe('my-notes.txt');
  expect(await readFile(await file.path(), 'utf8')).toContain('Repeat the A1c blood test');
});

test('Home shows the newest notes, or how notes work', async ({ page }) => {
  await mockIdentityApi(page);
  await mockPortalApi(page, COURSE_ONLY);
  await mockNotesApi(page);
  await signIn(page);
  const card = page.getByRole('region', { name: 'Your notes' });
  await expect(card.getByText('10 notes added')).toBeVisible();
  await expect(card.getByRole('link', { name: /^Go to 0:42/ })).toHaveAttribute(
    'href',
    /\/lessons\/lesson-62\?t=42$/,
  );
  await card.getByRole('link', { name: /^Open note/ }).click();
  await expect(page.getByRole('dialog', { name: 'Consultation note' })).toBeVisible();
});

test('a new member learns how notes work', async ({ page }) => {
  await mockIdentityApi(page);
  await mockPortalApi(page, NEW_MEMBER);
  await mockNotesApi(page, NO_NOTES);
  await signIn(page);
  await page.getByRole('link', { name: 'How notes work' }).click();
  await expect(page.getByRole('heading', { name: 'No notes yet' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Browse courses' })).toBeVisible();
});
