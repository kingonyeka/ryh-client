import { z } from 'zod';

// The bell (references/api-reference.md → Notifications): the in-app list from the comms service.

export const notificationSchema = z.object({
  id: z.string(),
  /** A notification setting's key, or null for account and security messages. */
  category: z.string().nullish(),
  title: z.string(),
  body: z.string().nullish(),
  /** Where tapping it goes, e.g. "/reports/123". */
  link: z.string().nullish(),
  readAt: z.string().nullish(),
  createdAt: z.string(),
});

/** GET /notifications: newest first, a page at a time. */
export const notificationPageSchema = z.object({
  notifications: z.array(notificationSchema),
  unreadCount: z.number(),
  /** Pass as `before` for the next page; null on the last. */
  nextBefore: z.string().nullish(),
});

/** POST /notifications/:id/read and /read-all: what's still unread. */
export const unreadCountSchema = z.object({ unreadCount: z.number() });

export type AppNotification = z.infer<typeof notificationSchema>;
export type NotificationPage = z.infer<typeof notificationPageSchema>;
