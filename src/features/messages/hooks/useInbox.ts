'use client';

import { useQuery } from '@tanstack/react-query';

import { getInbox } from '../api';

export const INBOX_QUERY_KEY = ['messages'] as const;

export function useInbox(isEnabled = true) {
  return useQuery({ queryKey: INBOX_QUERY_KEY, queryFn: getInbox, enabled: isEnabled });
}
