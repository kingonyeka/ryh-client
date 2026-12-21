import { api } from '@/lib/api-client';

import { notificationPageSchema, unreadCountSchema } from './schemas';

/** How many the bell's panel shows at a time (the API allows up to 50). */
export const NOTIFICATIONS_PAGE_SIZE = 20;

/** The newest notifications, or the ones before `before` ("Show earlier"). */
export async function getNotifications(before?: string) {
  const query = new URLSearchParams({ limit: String(NOTIFICATIONS_PAGE_SIZE) });
  if (before) query.set('before', before);
  return notificationPageSchema.parse(await api<unknown>(`/notifications?${query.toString()}`));
}

/** Opened one: it's read now. Answers with what's still unread. */
export async function markNotificationRead(id: string) {
  return unreadCountSchema.parse(
    await api<unknown>(`/notifications/${encodeURIComponent(id)}/read`, { method: 'POST' }),
  );
}

/** "Mark all read". */
export async function markAllNotificationsRead() {
  return unreadCountSchema.parse(await api<unknown>('/notifications/read-all', { method: 'POST' }));
}
