import type { QueryClient } from '@tanstack/react-query';

import type { Conversation, Inbox, Message } from './schemas';

export const INBOX_QUERY_KEY = ['messages'] as const;
export const conversationQueryKey = (id: string) => [...INBOX_QUERY_KEY, 'conversation', id];

/** Only the inbox: its key is also the start of every conversation's. */
export function refreshInbox(queryClient: QueryClient) {
  return queryClient.invalidateQueries({ queryKey: INBOX_QUERY_KEY, exact: true });
}

/** Adds a message once: a sent one also comes back over the live connection. */
export function addMessage(queryClient: QueryClient, id: string, message: Message) {
  queryClient.setQueryData<Conversation>(conversationQueryKey(id), (conversation) => {
    if (!conversation || conversation.messages.some((item) => item.id === message.id)) {
      return conversation;
    }
    return { ...conversation, messages: [...conversation.messages, message] };
  });
}

export function setSeenByStaff(queryClient: QueryClient, id: string, at: string) {
  queryClient.setQueryData<Conversation>(
    conversationQueryKey(id),
    (conversation) => conversation && { ...conversation, seenByStaffAt: at },
  );
}

/** Opening a conversation reads it: its badge goes without asking for the inbox again. */
export function clearUnread(queryClient: QueryClient, id: string) {
  queryClient.setQueryData<Inbox>(INBOX_QUERY_KEY, (inbox) => {
    const row = inbox?.conversations.find((item) => item.id === id);
    if (!inbox || !row?.unread) return inbox;
    return {
      ...inbox,
      unread: Math.max(0, inbox.unread - row.unread),
      conversations: inbox.conversations.map((item) =>
        item.id === id ? { ...item, unread: 0 } : item,
      ),
    };
  });
}
