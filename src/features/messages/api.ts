import { api } from '@/lib/api-client';

import {
  attachmentLinkSchema,
  attachmentSchema,
  conversationSchema,
  inboxSchema,
  messageSchema,
} from './schemas';
import type { Topic } from './topics';

// The patient's side of Messages (api() sends their token).

const conversationPath = (id: string) => `/messages/${encodeURIComponent(id)}`;

/** The member's conversations with the care team. */
export async function getInbox() {
  return inboxSchema.parse(await api<unknown>('/messages'));
}

/** One conversation. Reading it marks the care team's replies read. */
export async function getConversation(id: string) {
  return conversationSchema.parse(await api<unknown>(conversationPath(id)));
}

export type NewMessage = {
  /** Needed even with files: the API refuses an empty one. */
  body: string;
  /** One per message: sending a reply again with the same one doesn't send it twice. */
  clientId: string;
  attachmentIds?: string[];
};

/** `403 messaging_not_available` if they haven't paid for anything, or no longer have access. */
export async function startConversation(message: NewMessage & { topic: Topic }) {
  return conversationSchema.parse(
    await api<unknown>('/messages', { method: 'POST', body: message }),
  );
}

export async function sendReply(id: string, message: NewMessage) {
  return messageSchema.parse(
    await api<unknown>(`${conversationPath(id)}/messages`, { method: 'POST', body: message }),
  );
}

/** For a reply that arrives while the conversation is open. */
export async function markRead(id: string) {
  await api<unknown>(`${conversationPath(id)}/read`, { method: 'POST' });
}

/** A PDF or photo, uploaded before the message that carries it. */
export async function uploadAttachment(file: File) {
  const form = new FormData();
  form.append('file', file);
  return attachmentSchema.parse(
    await api<unknown>('/messages/attachments', { method: 'POST', body: form }),
  );
}

export async function getAttachmentLink(id: string) {
  const path = `/messages/attachments/${encodeURIComponent(id)}`;
  return attachmentLinkSchema.parse(await api<unknown>(path)).url;
}
