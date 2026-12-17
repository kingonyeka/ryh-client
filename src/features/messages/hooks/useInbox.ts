'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { getInbox, startConversation } from '../api';

export const INBOX_QUERY_KEY = ['messages'] as const;

export function useInbox(isEnabled = true) {
  return useQuery({ queryKey: INBOX_QUERY_KEY, queryFn: getInbox, enabled: isEnabled });
}

export function useStartConversation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: startConversation,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: INBOX_QUERY_KEY }),
  });
}
