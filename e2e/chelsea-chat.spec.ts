import { expect, test } from '@playwright/test';

import { logIn } from './support/log-in';
import { FEEL_GREAT_URL, mockChelseaApi } from './support/mock-chelsea-api';
import { mockIdentityApi } from './support/mock-identity-api';
import { mockPortalApi } from './support/mock-portal-api';

// "Ask Chelsea" (references/ai chelsea chat) against a faked website chat that keeps the
// conversation and lets a team member reply.

const GREETING_MS = 8000;
const POLL_MS = 5000;

test('a visitor asks Chelsea, is passed to the team and sees their reply', async ({ page }) => {
  await page.clock.install();
  const chat = await mockChelseaApi(page);
  await page.goto('/');
  await page.waitForLoadState('networkidle');

  // CW·01: the greeting, a few seconds in.
  await page.clock.fastForward(GREETING_MS);
  await page.getByRole('button', { name: /Questions about blood sugar/ }).click();

  // CW·02 → CW·04: a popular question, answered with a link card.
  const panel = page.getByRole('dialog', { name: 'Chat with Chelsea' });
  await panel.getByRole('button', { name: 'What is the Feel Great protocol?' }).click();
  const card = panel.getByRole('article', { name: 'The Feel Great protocol' });
  await expect(card.getByRole('link', { name: /Open the page/ })).toHaveAttribute(
    'href',
    FEEL_GREAT_URL,
  );

  // The chat carries on to another page.
  await page.keyboard.press('Escape');
  await page.getByRole('banner').getByRole('link', { name: 'About', exact: true }).click();
  await expect(page).toHaveURL('/about');
  await page.getByRole('button', { name: 'Chat with Chelsea' }).click();
  await expect(panel.getByRole('log')).toContainText('What is the Feel Great protocol?');

  // CW·07: the team takes over and asks where to reply.
  await panel.getByRole('button', { name: 'Talk to the team' }).click();
  await expect(panel.getByRole('heading', { level: 2, name: 'Reclaim team' })).toBeVisible();
  await expect(panel.getByRole('log')).toContainText('Passed to the Reclaim team');
  await panel
    .getByRole('textbox', { name: 'Where should the team reply if you leave this page?' })
    .fill('test@example.com');
  await panel.getByRole('button', { name: 'Save my email' }).click();
  await expect(panel.getByRole('button', { name: 'Save my email' })).toBeHidden();
  expect(chat.sent).toEqual([
    { text: 'What is the Feel Great protocol?' },
    { text: 'Can I talk to someone?' },
    { text: 'test@example.com', email: 'test@example.com' },
  ]);

  chat.teamReplies("Hi, this is Rae from the Reclaim team. I'm checking with Dr. Dieter.");
  await page.clock.fastForward(POLL_MS);
  await expect(panel.getByRole('log')).toContainText('Rae · Reclaim team');

  // CW·08: a reply while the chat is closed.
  await page.keyboard.press('Escape');
  chat.teamReplies('Dr. Dieter says yes, with one tip. Tap to read.');
  await page.clock.fastForward(POLL_MS);
  await page.getByRole('button', { name: /Dr\. Dieter says yes/ }).click();
  await expect(panel.getByRole('log')).toContainText('Dr. Dieter says yes, with one tip.');
});

test('a member is greeted by name in the portal', async ({ page }) => {
  await mockIdentityApi(page);
  await mockPortalApi(page);
  const chat = await mockChelseaApi(page);
  await page.goto('/login');
  await logIn(page);
  await expect(page).toHaveURL('/home');

  await page.getByRole('button', { name: 'Chat with Chelsea' }).click();
  const panel = page.getByRole('dialog', { name: 'Chat with Chelsea' });
  await panel.getByRole('button', { name: 'Messages' }).click();
  await expect(panel.getByRole('log')).toContainText('Hi Jane 👋');

  await panel.getByRole('textbox', { name: 'Message' }).fill('I missed my walk after lunch');
  await panel.getByRole('button', { name: 'Send' }).click();
  await expect(panel.getByRole('log')).toContainText("You're definitely not alone");
  expect(chat.sent).toEqual([{ text: 'I missed my walk after lunch' }]);
});
