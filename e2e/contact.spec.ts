import { expect, test } from '@playwright/test';

import { CORS_HEADERS } from './support/mock-identity-api';

test('the contact form checks the fields, sends the request and confirms it', async ({ page }) => {
  // The contact API, faked: nobody is signed in, and the request gets a reference.
  await page.route('**/v1/**', async (route) => {
    const request = route.request();
    if (request.method() === 'OPTIONS')
      return route.fulfill({ status: 204, headers: CORS_HEADERS });
    const json = (status: number, body: unknown) =>
      route.fulfill({
        status,
        headers: { ...CORS_HEADERS, 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
    const path = new URL(request.url()).pathname;
    if (path.endsWith('/contact') && request.method() === 'POST') {
      const body = request.postDataJSON() as { topic: string; email: string };
      return json(201, {
        reference: 'RYH-7KQ2MX',
        topic: body.topic,
        receivedAt: '2026-12-10T10:15:00.000Z',
        email: body.email,
      });
    }
    return json(401, { status: 401, code: 'session_expired' });
  });

  await page.goto('/contact');
  await expect(page).toHaveTitle('Contact us | Reclaim Your Health');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Talk to the Reclaim team' }),
  ).toBeVisible();

  const send = page.getByRole('button', { name: 'Send request' });
  await send.click();
  await expect(page.getByRole('textbox', { name: 'Full name' })).toBeFocused();
  await expect(page.getByText('Choose a request type.')).toBeVisible();

  await page.getByRole('textbox', { name: 'Full name' }).fill('Jane Test');
  await page.getByRole('textbox', { name: 'Email' }).fill('test@example.com');
  await page.getByRole('combobox', { name: 'Request type' }).selectOption('Courses');
  await page
    .getByRole('textbox', { name: 'Additional info / description' })
    .fill('Which course should I start with?');
  // The label carries the checkbox's 44px hit area, so click it as a person would.
  const consent = 'I agree that Reclaim can contact me about this request.';
  await page.getByText(consent).click();
  await expect(page.getByRole('checkbox', { name: consent })).toBeChecked();
  await send.click();

  const dialog = page.getByRole('dialog', { name: 'Message sent' });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('RYH-7KQ2MX');
  await expect(dialog).toContainText('test@example.com');
});
