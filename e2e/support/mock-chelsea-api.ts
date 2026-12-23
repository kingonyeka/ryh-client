import type { Page } from '@playwright/test';

import type { ChelseaButton, ChelseaMessage } from '../../src/features/chelsea/schemas';
import { CORS_HEADERS } from './mock-identity-api';

// Chelsea's website chat against a faked API that keeps the conversation
// (references/api-reference.md → Website chat; shapes from the backend's website.routes.ts).

const SESSION_ID = 'e2e-session-0123456789abcdefghijklmnop';
export const FEEL_GREAT_URL = 'https://reclaimyourhealthwithdrdieter.com/feel-great';

const json = (body: unknown, status = 200) => ({
  status,
  headers: { ...CORS_HEADERS, 'content-type': 'application/json' },
  body: JSON.stringify(body),
});

type Reply = { text: string; buttons?: ChelseaButton[] };

/** What Chelsea answers, by what was asked (the real one uses triggers and the AI). */
function answerTo(text: string): { replies: Reply[]; handsOff: boolean } {
  const asked = text.toLowerCase();
  if (asked.includes('feel great')) {
    return {
      handsOff: false,
      replies: [
        {
          text: 'Absolutely 😊',
          buttons: [
            { label: 'The Feel Great protocol', action: 'feel_great_link', url: FEEL_GREAT_URL },
          ],
        },
        { text: 'Pick your Unimate flavor, Balance is already selected, then tap "Buy now".' },
      ],
    };
  }
  if (asked.includes('talk to someone') || asked.includes('metformin')) {
    return {
      handsOff: true,
      replies: [
        {
          text: "Good question. Medicine questions are best answered by the team, so I've passed your chat to them.",
        },
      ],
    };
  }
  return {
    handsOff: false,
    replies: [{ text: "That sounds really frustrating. You're definitely not alone in that." }],
  };
}

export type ChelseaApi = {
  /** A team member answers (it reaches the page on its next poll). */
  teamReplies: (text: string, name?: string) => void;
  /** What the page sent, in order. */
  sent: { text: string; email?: string }[];
};

export async function mockChelseaApi(page: Page): Promise<ChelseaApi> {
  const thread: ChelseaMessage[] = [];
  const sent: ChelseaApi['sent'] = [];
  let clock = Date.parse('2026-12-23T15:00:00.000Z');
  let isPaused = false;

  function add(from: ChelseaMessage['from'], text: string, extra: Partial<ChelseaMessage> = {}) {
    clock += 1000;
    const message: ChelseaMessage = {
      id: `m${thread.length + 1}`,
      from,
      name: from === 'you' ? null : from === 'chelsea' ? 'Chelsea' : 'Reclaim team',
      text,
      buttons: [],
      at: new Date(clock).toISOString(),
      ...extra,
    };
    thread.push(message);
    return message;
  }

  await page.route('**/v1/chelsea/chat**', async (route) => {
    const request = route.request();
    if (request.method() === 'OPTIONS')
      return route.fulfill({ status: 204, headers: CORS_HEADERS });
    const url = new URL(request.url());

    if (url.pathname.endsWith('/chelsea/chat')) {
      return route.fulfill(json({ sessionId: SESSION_ID }, 201));
    }

    if (request.method() === 'POST') {
      const body = request.postDataJSON() as { sessionId: string; text: string; email?: string };
      sent.push({ text: body.text, ...(body.email && { email: body.email }) });
      add('you', body.text);
      // A paused chat waits for the team.
      if (isPaused) return route.fulfill(json({ replies: [] }, 201));
      const { replies, handsOff } = answerTo(body.text);
      isPaused = handsOff;
      const saved = replies.map((reply) =>
        add('chelsea', reply.text, { buttons: reply.buttons ?? [] }),
      );
      return route.fulfill(json({ replies: saved }, 201));
    }

    const after = url.searchParams.get('after');
    const messages = after ? thread.filter((message) => message.at > after) : thread;
    return route.fulfill(json({ messages }));
  });

  return {
    sent,
    teamReplies: (text, name = 'Rae Lin') => {
      add('team', text, { name });
    },
  };
}
