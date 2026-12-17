import { z } from 'zod';

// The patient's messages with the care team (references/api-reference.md → Messages).

const conversationRowSchema = z.object({
  id: z.string(),
  /** consultation, billing, coaching, course or general */
  topic: z.string(),
  subject: z.string().nullish(),
  lastMessageAt: z.string(),
  lastMessagePreview: z.string().nullable(),
  /** patient or staff */
  lastMessageFrom: z.string().nullable(),
  unread: z.number(),
});

/** GET /messages */
export const inboxSchema = z.object({
  conversations: z.array(conversationRowSchema),
  /** Unread replies across every conversation. */
  unread: z.number(),
  /** false until they book a call or join a course. */
  canMessage: z.boolean(),
  /** "Mon–Fri, 9:00–17:00 CT" */
  replyHours: z.string().nullish(),
});

/** POST /messages/attachments, and each file on a message. */
export const attachmentSchema = z.object({
  id: z.string(),
  filename: z.string(),
  contentType: z.string(),
  bytes: z.number(),
});

/** GET /messages/attachments/:id: a link that works for 15 minutes. */
export const attachmentLinkSchema = z.object({ url: z.url({ protocol: /^https?$/ }) });

export const messageSchema = z.object({
  id: z.string(),
  author: z.object({
    /** patient or staff */
    type: z.string(),
    name: z.string().nullish(),
  }),
  body: z.string(),
  createdAt: z.string(),
  attachments: z.array(attachmentSchema),
});

/** GET /messages/:id, and what starting one answers. */
export const conversationSchema = z.object({
  id: z.string(),
  topic: z.string(),
  subject: z.string().nullish(),
  /** When the care team last opened it: "Read" for everything sent before. */
  seenByStaffAt: z.string().nullish(),
  messages: z.array(messageSchema),
  replyHours: z.string().nullish(),
});

/** What the live connection sends a patient. Other kinds are for the care team's app. */
export const liveEventSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('ready') }),
  /** token_invalid and forbidden end the connection. */
  z.object({ type: z.literal('error'), code: z.string() }),
  z.object({
    type: z.literal('message.created'),
    conversationId: z.string(),
    /** Left out, with `refetch`, when it was too long to send. */
    message: messageSchema.optional(),
  }),
  z.object({
    type: z.literal('typing'),
    conversationId: z.string(),
    by: z.object({ name: z.string().nullish() }),
  }),
  z.object({
    type: z.literal('read'),
    conversationId: z.string(),
    by: z.string(),
    at: z.string(),
  }),
]);

export type Inbox = z.infer<typeof inboxSchema>;
export type ConversationRow = Inbox['conversations'][number];
export type Conversation = z.infer<typeof conversationSchema>;
export type Message = z.infer<typeof messageSchema>;
export type Attachment = z.infer<typeof attachmentSchema>;
export type LiveEvent = z.infer<typeof liveEventSchema>;
