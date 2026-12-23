import { z } from 'zod';

// The website chat (references/api-reference.md → "Chelsea, the AI coach" → Website chat).

/** "Also show these buttons": a saved link, or `talk_to_team` (no URL: send a message instead). */
export const chelseaButtonSchema = z.object({
  label: z.string(),
  action: z.string(),
  url: z.string().nullable(),
});

export const chelseaMessageSchema = z.object({
  id: z.string(),
  from: z.enum(['you', 'chelsea', 'team']),
  /** "Chelsea", or the team member's name ("Rae Lin"); null for the visitor's own messages. */
  name: z.string().nullable(),
  text: z.string(),
  buttons: z.array(chelseaButtonSchema),
  /** ISO time. */
  at: z.string(),
});

/** POST /v1/chelsea/chat */
export const startChatResponseSchema = z.object({ sessionId: z.string() });

/** POST /v1/chelsea/chat/messages: Chelsea's answers, at once. */
export const sendMessageResponseSchema = z.object({ replies: z.array(chelseaMessageSchema) });

/** GET /v1/chelsea/chat/messages: the chat, or what's new since `after`. */
export const chatMessagesResponseSchema = z.object({ messages: z.array(chelseaMessageSchema) });

export type ChelseaButton = z.infer<typeof chelseaButtonSchema>;
export type ChelseaMessage = z.infer<typeof chelseaMessageSchema>;
