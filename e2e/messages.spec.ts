import { expect, test, type Page, type WebSocketRoute } from '@playwright/test';

import {
  fromTeam,
  makeConversation,
  makeInbox,
  makeMessage,
  messagesAnswers,
  REPORT_CHAT_ID,
} from '../src/features/messages/test-data';
import { NEW_MEMBER } from '../src/features/portal/test-data';
import { logIn } from './support/log-in';
import { CORS_HEADERS, mockIdentityApi } from './support/mock-identity-api';
import { mockPortalApi } from './support/mock-portal-api';

// Messages (references/dashboard/plan.md, slice 6), against a faked API and live connection.

const CHAT = `/messages/${REPORT_CHAT_ID}`;
const JSON_HEADERS = { ...CORS_HEADERS, 'content-type': 'application/json' };

/** Plays the live server: answers the sign-in, and can push events. */
async function mockLive(page: Page) {
  const received: { type: string }[] = [];
  let socket: WebSocketRoute | undefined;
  await page.routeWebSocket(/\/v1\/messages\/live$/, (ws) => {
    socket = ws;
    ws.onMessage((text) => {
      const message = JSON.parse(String(text)) as { type: string };
      received.push(message);
      if (message.type === 'auth') ws.send(JSON.stringify({ type: 'ready', you: {} }));
    });
  });
  return { received, push: (event: unknown) => socket?.send(JSON.stringify(event)) };
}

async function openHome(page: Page, answers: Record<string, unknown>) {
  await mockIdentityApi(page);
  await mockPortalApi(page, { ...NEW_MEMBER, ...answers });
  const live = await mockLive(page);
  await page.goto('/login');
  await logIn(page);
  await expect(page).toHaveURL('/home');
  return live;
}

test('a member reads a reply, answers with a file and gets one back live', async ({ page }) => {
  const live = await openHome(page, messagesAnswers(new Date()));
  const sent: unknown[] = [];
  await page.route('**/v1/messages/attachments', (route) =>
    route.request().method() === 'POST'
      ? route.fulfill({
          status: 201,
          headers: JSON_HEADERS,
          body: JSON.stringify({
            id: 'f-9',
            filename: 'readings.pdf',
            contentType: 'application/pdf',
            bytes: 2048,
          }),
        })
      : route.fallback(),
  );
  await page.route(`**/v1${CHAT}/*`, (route) => {
    if (route.request().method() !== 'POST') return route.fallback();
    if (route.request().url().endsWith('/read')) {
      sent.push('read');
      return route.fulfill({ status: 200, headers: JSON_HEADERS, body: '{}' });
    }
    const { body, attachmentIds } = route.request().postDataJSON() as {
      body: string;
      attachmentIds: string[];
    };
    sent.push({ body, attachmentIds });
    const message = makeMessage({ id: 'm-new', body, createdAt: new Date().toISOString() });
    return route.fulfill({ status: 201, headers: JSON_HEADERS, body: JSON.stringify(message) });
  });

  await page
    .getByRole('link', { name: /Messages$/ })
    .first()
    .click();
  await expect(page).toHaveURL('/messages');
  const log = page.getByRole('log');
  await expect(log).toContainText('a small, protein-rich meal is fine');
  await page.getByRole('link', { name: 'Open conversation' }).click();
  await expect(page).toHaveURL(CHAT);

  await page.getByLabel('Attach files').setInputFiles({
    name: 'readings.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from('%PDF-1.4'),
  });
  await expect(page.getByRole('list', { name: 'Attached files' })).toContainText('readings.pdf');
  await page.getByRole('textbox', { name: 'Your message' }).fill('Here are my readings');
  await page.getByRole('textbox', { name: 'Your message' }).press('Enter');
  await expect(log).toContainText('Here are my readings');
  await expect(page.getByRole('textbox', { name: 'Your message' })).toHaveValue('');
  expect(sent).toEqual([{ body: 'Here are my readings', attachmentIds: ['f-9'] }]);
  expect(live.received.map(({ type }) => type)).toContain('typing');

  live.push({ type: 'typing', conversationId: REPORT_CHAT_ID, by: { name: 'Amara Okafor' } });
  await expect(page.getByText('Amara Okafor is typing…')).toBeVisible();
  live.push({
    type: 'message.created',
    conversationId: REPORT_CHAT_ID,
    message: fromTeam({ id: 'm-live', body: 'Thank you, those look good.' }),
    unread: 1,
  });
  await expect(log).toContainText('Thank you, those look good.');
  await expect.poll(() => sent.at(-1)).toBe('read');
});

test('on a phone, the inbox opens a conversation on its own page', async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 852 });
  await openHome(page, messagesAnswers(new Date()));
  await page.goto('/messages');

  await expect(page.getByRole('log')).toHaveCount(0);
  await page.getByRole('link', { name: /Your consultation report/ }).click();
  await expect(page).toHaveURL(CHAT);
  // Opened at the newest message, with the box to answer in view.
  await expect(page.getByText(/Here is a list to pick from/)).toBeInViewport();
  await expect(page.getByRole('textbox', { name: 'Your message' })).toBeInViewport();
});

test('a member starts a conversation about a payment', async ({ page }) => {
  await openHome(page, {
    '/messages': makeInbox({ conversations: [] }),
    '/messages/c-new': makeConversation({ id: 'c-new', topic: 'billing' }),
  });
  let topic: unknown;
  await page.route('**/v1/messages', (route) => {
    if (route.request().method() !== 'POST') return route.fallback();
    topic = (route.request().postDataJSON() as { topic: string }).topic;
    return route.fulfill({
      status: 201,
      headers: JSON_HEADERS,
      body: JSON.stringify(makeConversation({ id: 'c-new', topic: 'billing' })),
    });
  });

  await page.goto('/messages');
  await page.getByRole('button', { name: 'New message' }).click();
  const dialog = page.getByRole('dialog', { name: 'New message' });
  await dialog.getByRole('combobox').selectOption('Payments and receipts');
  await dialog.getByRole('textbox', { name: 'Your message' }).fill('Can I get a receipt?');
  await dialog.getByRole('button', { name: 'Send' }).click();

  await expect(page).toHaveURL('/messages/c-new');
  await expect(page.getByRole('heading', { name: 'Billing' })).toBeVisible();
  expect(topic).toBe('billing');
});

test('a message that arrives on another page shows on the tab without a refresh', async ({
  page,
}) => {
  const answers: Record<string, unknown> = { '/messages': makeInbox({ unread: 0 }) };
  const live = await openHome(page, answers);
  const tab = page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('link', { name: /Messages/ });
  await expect(tab).toHaveAccessibleName('Messages');
  await expect.poll(() => live.received.length).toBeGreaterThan(0);

  // mockPortalApi copied `answers`, so the newer inbox is layered over it.
  await mockPortalApi(page, { ...NEW_MEMBER, '/messages': makeInbox({ unread: 1 }) });
  live.push({
    type: 'message.created',
    conversationId: REPORT_CHAT_ID,
    message: fromTeam({ id: 'm-live' }),
    unread: 1,
  });
  await expect(tab).toHaveAccessibleName('1 unread Messages');
});
