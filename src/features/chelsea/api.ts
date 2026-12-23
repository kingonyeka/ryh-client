import { api } from '@/lib/api-client';
import { mightHaveSession } from '@/lib/auth/token-store';

import {
  chatMessagesResponseSchema,
  sendMessageResponseSchema,
  startChatResponseSchema,
} from './schemas';

// The public website chat. Anyone can chat; with a member's token the chat is linked to their
// account, so the token goes along whenever someone might be signed in on this browser (asking
// for it otherwise would only make strangers wait for a refused session check).

const CHAT_PATH = '/chelsea/chat';
const MESSAGES_PATH = `${CHAT_PATH}/messages`;

/** Who the visitor said they are; a signed-in member is recognised from the token instead. */
export type Contact = { name?: string; email?: string };

/** Starts a chat. Keep the id in memory only: it is the visitor's key to the chat. */
export async function startChat(contact: Contact = {}) {
  const data = await api<unknown>(CHAT_PATH, {
    method: 'POST',
    body: contact,
    auth: mightHaveSession(),
  });
  return startChatResponseSchema.parse(data).sessionId;
}

/** Sends one message and returns Chelsea's answers (none while the team has the chat). */
export async function sendChatMessage(sessionId: string, text: string, contact: Contact = {}) {
  const data = await api<unknown>(MESSAGES_PATH, {
    method: 'POST',
    body: { sessionId, text, ...contact },
    auth: mightHaveSession(),
  });
  return sendMessageResponseSchema.parse(data).replies;
}

/** The chat, or only what's new since `after` (an ISO time): the team's replies arrive here. */
export async function getChatMessages(sessionId: string, after?: string) {
  const query = new URLSearchParams({ sessionId, ...(after && { after }) });
  const data = await api<unknown>(`${MESSAGES_PATH}?${query.toString()}`, {
    auth: mightHaveSession(),
  });
  return chatMessagesResponseSchema.parse(data).messages;
}
