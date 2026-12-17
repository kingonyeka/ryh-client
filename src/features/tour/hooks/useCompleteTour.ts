'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api-client';
import { ACCOUNT_QUERY_KEY, type Account } from '@/lib/auth';

const RETRIES = 2;

/**
 * Finish or Skip: it isn't shown again. Saved quietly: the account here is updated at once, and at
 * worst the tour shows again next time. Doing it twice is safe.
 */
export function useCompleteTour() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api<unknown>('/account/tour', { method: 'POST' }),
    retry: RETRIES,
    onMutate: () => {
      queryClient.setQueryData<Account | null>(
        ACCOUNT_QUERY_KEY,
        (account) => account && { ...account, tour: { completedAt: new Date().toISOString() } },
      );
    },
  });
}
