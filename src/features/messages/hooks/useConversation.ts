'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';

import { getConversation } from '../api';
import { clearUnread, conversationQueryKey } from '../message-cache';

/** One conversation. Loading it marks it read. */
export function useConversation(id: string) {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: conversationQueryKey(id),
    queryFn: async () => {
      const conversation = await getConversation(id);
      clearUnread(queryClient, id);
      return conversation;
    },
    // Always asked again on opening, so it's marked read and nothing is missed.
    staleTime: 0,
  });
}
