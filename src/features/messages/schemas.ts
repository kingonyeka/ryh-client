import { z } from 'zod';

// The patient's messages with the care team (references/api-reference.md → Messages).

const conversationSchema = z.object({
  id: z.string(),
  lastMessageAt: z.string(),
  lastMessagePreview: z.string().nullable(),
  /** patient or staff */
  lastMessageFrom: z.string().nullable(),
  unread: z.number(),
});

/** GET /messages */
export const inboxSchema = z.object({
  conversations: z.array(conversationSchema),
  /** Unread replies across every conversation. */
  unread: z.number(),
  /** false until they book a call or join a course. */
  canMessage: z.boolean(),
  /** "Mon–Fri, 9:00–17:00 CT" */
  replyHours: z.string().nullish(),
});

export type Inbox = z.infer<typeof inboxSchema>;
