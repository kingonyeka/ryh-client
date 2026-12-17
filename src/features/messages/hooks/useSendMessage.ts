'use client';

import { useMutation, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { useRef } from 'react';

import { getConversation, getInbox, sendReply, startConversation } from '../api';
import { addMessage, conversationQueryKey, INBOX_QUERY_KEY, refreshInbox } from '../message-cache';
import type { Inbox } from '../schemas';
import type { Topic } from '../topics';

type Draft = { body: string; attachmentIds?: string[] };

const PREVIEW_LENGTH = 140;
/** A message as the API shortens it for the inbox. */
const previewOf = (body: string) => body.replace(/\s+/g, ' ').trim().slice(0, PREVIEW_LENGTH);

/** Replies: the same words and files keep their id, so trying again can't send them twice. */
export function useSendReply(conversationId: string) {
  const queryClient = useQueryClient();
  const attempt = useRef<{ key: string; clientId: string }>(undefined);

  return useMutation({
    mutationFn: ({ body, attachmentIds = [] }: Draft) => {
      const key = JSON.stringify([body, attachmentIds]);
      if (attempt.current?.key !== key) attempt.current = { key, clientId: crypto.randomUUID() };
      const { clientId } = attempt.current;
      return sendReply(conversationId, { body, clientId, attachmentIds });
    },
    onSuccess: (message) => {
      attempt.current = undefined;
      addMessage(queryClient, conversationId, message);
      void refreshInbox(queryClient);
    },
  });
}

type StartAttempt = { key: string; clientId: string; knownIds?: Set<string> };

const knownConversations = (queryClient: QueryClient) => {
  const inbox = queryClient.getQueryData<Inbox>(INBOX_QUERY_KEY);
  return inbox && new Set(inbox.conversations.map(({ id }) => id));
};

/** The conversation an earlier try did start, if its answer never reached us. */
async function findStarted(topic: Topic, body: string, knownIds: Set<string>) {
  const { conversations } = await getInbox();
  const started = conversations.find(
    (row) =>
      !knownIds.has(row.id) &&
      row.topic === topic &&
      row.lastMessageFrom === 'patient' &&
      row.lastMessagePreview === previewOf(body),
  );
  return started && getConversation(started.id);
}

/**
 * New conversations. The API starts another one when a new message is sent again, whatever its
 * `clientId`, so a second try first looks for what the first one left behind.
 * TODO(api: messages): drop the check once POST /messages is safe to retry.
 */
export function useStartConversation() {
  const queryClient = useQueryClient();
  const attempt = useRef<StartAttempt>(undefined);

  return useMutation({
    mutationFn: async ({ topic, body, attachmentIds = [] }: Draft & { topic: Topic }) => {
      const key = JSON.stringify([topic, body, attachmentIds]);
      if (attempt.current?.key !== key) {
        attempt.current = {
          key,
          clientId: crypto.randomUUID(),
          knownIds: knownConversations(queryClient),
        };
      } else if (attempt.current.knownIds) {
        const started = await findStarted(topic, body, attempt.current.knownIds);
        if (started) return started;
      }
      const { clientId } = attempt.current;
      return startConversation({ topic, body, clientId, attachmentIds });
    },
    onSuccess: (conversation) => {
      attempt.current = undefined;
      queryClient.setQueryData(conversationQueryKey(conversation.id), conversation);
      return refreshInbox(queryClient);
    },
  });
}
