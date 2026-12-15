import { api } from '@/lib/api-client';

import { inboxSchema } from './schemas';

/** The member's conversations with the care team (api() sends their token). */
export async function getInbox() {
  return inboxSchema.parse(await api<unknown>('/messages'));
}
