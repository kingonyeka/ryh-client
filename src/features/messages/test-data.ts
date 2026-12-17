// Test-only conversations shaped like references/api-reference.md → Messages, shared by the unit
// tests, the e2e mock and the screenshots. No real patient data.
import type { Conversation, ConversationRow, Inbox, Message } from './schemas';

const MINUTE_MS = 60_000;
const DAY_MS = 24 * 60 * MINUTE_MS;
export const REPORT_CHAT_ID = 'conv-report';
export const BILLING_CHAT_ID = 'conv-billing';

export function makeMessage(overrides: Partial<Message> = {}): Message {
  return {
    id: 'm-1',
    author: { type: 'patient', name: 'Jane Test' },
    body: 'Is a small meal after 9 okay?',
    createdAt: '2026-12-10T16:12:00.000Z',
    attachments: [],
    ...overrides,
  };
}

export const fromTeam = (overrides: Partial<Message> = {}) =>
  makeMessage({ author: { type: 'staff', name: 'Amara Okafor' }, ...overrides });

export function makeRow(overrides: Partial<ConversationRow> = {}): ConversationRow {
  return {
    id: REPORT_CHAT_ID,
    topic: 'consultation',
    subject: null,
    lastMessageAt: '2026-12-10T16:12:00.000Z',
    lastMessagePreview: 'Is a small meal after 9 okay?',
    lastMessageFrom: 'patient',
    unread: 0,
    ...overrides,
  };
}

export const makeInbox = (overrides: Partial<Inbox> = {}): Inbox => ({
  conversations: [makeRow()],
  unread: 0,
  canMessage: true,
  replyHours: 'Mon–Fri, 9:00–17:00 CT',
  ...overrides,
});

export const makeConversation = (overrides: Partial<Conversation> = {}): Conversation => ({
  id: REPORT_CHAT_ID,
  topic: 'consultation',
  subject: null,
  seenByStaffAt: null,
  messages: [makeMessage()],
  replyHours: 'Mon–Fri, 9:00–17:00 CT',
  ...overrides,
});

/** P2·43: a conversation about a report with an unread answer, and one about a payment. */
export function messagesAnswers(now: Date): Record<string, unknown> {
  const ago = (ms: number) => new Date(now.getTime() - ms).toISOString();
  const question = makeMessage({
    id: 'm-2',
    body: 'Hi! My report says to have my main meal before 8 pm. I work late on Tuesdays. Is a small meal after 9 okay on those days?',
    createdAt: ago(5 * DAY_MS),
  });
  const answer = fromTeam({
    id: 'm-3',
    body: 'Great question, Jane. On late days a small, protein-rich meal is fine. Here is a list to pick from.',
    createdAt: ago(MINUTE_MS),
    attachments: [
      { id: 'f-1', filename: 'Late meals.pdf', contentType: 'application/pdf', bytes: 240_000 },
    ],
  });
  const receipt = fromTeam({
    id: 'm-9',
    body: 'Your receipt is ready to download.',
    createdAt: ago(10 * DAY_MS),
  });

  return {
    '/messages': makeInbox({
      unread: 1,
      conversations: [
        makeRow({
          subject: 'Your consultation report',
          lastMessageAt: answer.createdAt,
          lastMessagePreview: answer.body,
          lastMessageFrom: 'staff',
          unread: 1,
        }),
        makeRow({
          id: BILLING_CHAT_ID,
          topic: 'billing',
          lastMessageAt: receipt.createdAt,
          lastMessagePreview: receipt.body,
          lastMessageFrom: 'staff',
        }),
      ],
    }),
    [`/messages/${REPORT_CHAT_ID}`]: makeConversation({
      subject: 'Your consultation report',
      seenByStaffAt: ago(4 * DAY_MS),
      messages: [
        fromTeam({
          id: 'm-1',
          author: { type: 'staff', name: 'Dr. Dieter' },
          body: 'Welcome, Jane! Ask us anything about your report.',
          createdAt: ago(6 * DAY_MS),
        }),
        question,
        answer,
      ],
    }),
    [`/messages/${BILLING_CHAT_ID}`]: makeConversation({
      id: BILLING_CHAT_ID,
      topic: 'billing',
      messages: [receipt],
    }),
  };
}
