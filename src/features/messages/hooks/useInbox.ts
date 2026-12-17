'use client';

import { useQuery } from '@tanstack/react-query';

import { getInbox } from '../api';
import { INBOX_QUERY_KEY } from '../message-cache';

export function useInbox(isEnabled = true) {
  return useQuery({ queryKey: INBOX_QUERY_KEY, queryFn: getInbox, enabled: isEnabled });
}
