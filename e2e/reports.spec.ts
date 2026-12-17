import { expect, test, type Page } from '@playwright/test';

import { makeConversation } from '../src/features/messages/test-data';
import { NEW_MEMBER } from '../src/features/portal/test-data';
import {
  assessmentOnlyAnswers,
  FIRST_REPORT_ID,
  FOLLOW_UP_ID,
  reportsAnswers,
} from '../src/features/reports/test-answers';
import { logIn } from './support/log-in';
import { CORS_HEADERS, mockIdentityApi } from './support/mock-identity-api';
import { mockPortalApi } from './support/mock-portal-api';

// Reports (references/dashboard/plan.md, slice 5), against a faked API.

async function openHome(page: Page, answers: Record<string, unknown>) {
  await mockIdentityApi(page);
  await mockPortalApi(page, { ...NEW_MEMBER, ...answers });
  await page.goto('/login');
  await logIn(page);
  await expect(page).toHaveURL('/home');
}

async function mockPdf(page: Page, path: string) {
  await page.route(`**/v1${path}`, (route) =>
    route.fulfill({
      status: 200,
      headers: {
        ...CORS_HEADERS,
        'access-control-expose-headers': 'Content-Disposition',
        'content-type': 'application/pdf',
        'content-disposition': 'attachment; filename="Reclaim-report-BK-TEST.pdf"',
      },
      body: '%PDF-1.4',
    }),
  );
}

test('a member finds a report, reads it as a document and saves it', async ({ page }) => {
  await openHome(page, reportsAnswers(new Date()));
  await mockPdf(page, `/reports/${FIRST_REPORT_ID}/pdf`);

  await page.getByRole('link', { name: 'Reports', exact: true }).first().click();
  await expect(page).toHaveURL('/reports');
  await page.getByRole('searchbox', { name: 'Search reports' }).fill('fit consultation');
  await page.getByRole('link', { name: /^PDF Metabolic Reset Fit Consultation report/ }).click();
  await expect(page).toHaveURL(`/reports/${FIRST_REPORT_ID}/pdf`);

  const pages = page.getByRole('group', { name: 'Pages' });
  await expect(pages).toContainText('1 / 3');
  await pages.getByRole('button', { name: 'Next page' }).click();
  await expect(pages).toContainText('2 / 3');
  await page
    .getByRole('navigation', { name: 'Pages' })
    .getByRole('button', { name: 'Page 3' })
    .click();
  await expect(pages).toContainText('3 / 3');

  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download PDF' }).click();
  expect((await download).suggestedFilename()).toBe('Reclaim-report-BK-TEST.pdf');

  await page.getByRole('link', { name: 'My reports' }).click();
  await expect(page).toHaveURL('/reports');
});

test('a member asks the care team about a report', async ({ page }) => {
  await openHome(page, reportsAnswers(new Date()));
  const sent: { body: string; topic: string }[] = [];
  await page.route('**/v1/messages', (route) => {
    if (route.request().method() !== 'POST') return route.fallback();
    sent.push(route.request().postDataJSON() as (typeof sent)[number]);
    return route.fulfill({
      status: 201,
      headers: { ...CORS_HEADERS, 'content-type': 'application/json' },
      body: JSON.stringify(makeConversation({ id: 'c-1' })),
    });
  });

  await page.goto(`/reports/${FOLLOW_UP_ID}`);
  await page.getByRole('button', { name: 'Ask a question' }).click();
  const dialog = page.getByRole('dialog', { name: 'Ask a question' });
  await dialog.getByRole('textbox', { name: 'Your question' }).fill('Is tea fine?');
  await dialog.getByRole('button', { name: 'Send' }).click();

  await expect(page.getByText('Your question is on its way')).toBeVisible();
  await expect(dialog).toBeHidden();
  expect(sent).toHaveLength(1);
  expect(sent[0]).toMatchObject({
    topic: 'consultation',
    body: expect.stringMatching(/^Is tea fine\?\n\nAbout: Follow-up consultation report, /),
  });
});

test('the assessment report leads to booking a consultation', async ({ page }) => {
  await openHome(page, assessmentOnlyAnswers(new Date()));

  await page.getByRole('link', { name: 'Reports', exact: true }).first().click();
  await page.getByRole('link', { name: /^Open report Health assessment summary/ }).click();
  await expect(page).toHaveURL('/reports/assessment');
  await expect(page.getByText('Dr. Dieter completes this on your call.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Book consultation · $149' })).toHaveAttribute(
    'href',
    '/book/time?type=fit',
  );
});

test('the email link to a report comes back to it after logging in', async ({ page }) => {
  await mockIdentityApi(page);
  await mockPortalApi(page, { ...NEW_MEMBER, ...reportsAnswers(new Date()) });
  await page.goto(`/reports/${FOLLOW_UP_ID}`);
  await expect(page).toHaveURL(/\/login\?next=/);
  await logIn(page);

  await expect(page).toHaveURL(`/reports/${FOLLOW_UP_ID}`);
  await expect(page.getByRole('heading', { name: 'Your consultation report' })).toBeVisible();
});
