'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useToast } from '@/components/ui/ToastProvider';
import { ACCOUNT_QUERY_KEY, type Account } from '@/lib/auth';

import { cancelDeletion } from '../api';

/** "Keep my account" (DA·05 → DA·06): the deletion is off, and every notice about it goes. */
export function useKeepAccount() {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: cancelDeletion,
    onSuccess: () => {
      queryClient.setQueryData<Account | null>(
        ACCOUNT_QUERY_KEY,
        (account) => account && { ...account, deletionScheduledFor: null },
      );
      toast.show({
        title: 'Your account is staying',
        description: "We've cancelled the deletion.",
      });
    },
  });
}
