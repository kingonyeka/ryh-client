import { api } from '@/lib/api-client';

import { inboxSchema } from './schemas';

/** The member's conversations with the care team (api() sends their token). */
export async function getInbox() {
  return inboxSchema.parse(await api<unknown>('/messages'));
}

export type NewConversation = {
  topic: 'consultation' | 'billing' | 'coaching' | 'course' | 'general';
  body: string;
  /** One per message: sending the same one again (a retry) doesn't send it twice. */
  clientId: string;
};

/** Writes to the care team. `403 messaging_not_available` if they haven't paid for anything. */
export async function startConversation(message: NewConversation) {
  await api<unknown>('/messages', { method: 'POST', body: message });
}
