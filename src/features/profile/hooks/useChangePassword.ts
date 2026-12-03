'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { ACCOUNT_QUERY_KEY, type Account } from '@/lib/auth';

import { changePassword } from '../api';

/** "Update password"; the cached account gets the new "last changed" time. */
export function useChangePassword() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: changePassword,
    onSuccess: ({ passwordChangedAt }) =>
      queryClient.setQueryData<Account>(ACCOUNT_QUERY_KEY, (account) =>
        account ? { ...account, hasPassword: true, passwordChangedAt } : account,
      ),
  });
}
