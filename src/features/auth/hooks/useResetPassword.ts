'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { ACCOUNT_QUERY_KEY, setAccessToken } from '@/lib/auth';

import { resetPassword } from '../api';

/**
 * Sets the new password. The API signs every device out, this one included, so the in-memory
 * session and any cached account go too.
 */
export function useResetPassword() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: resetPassword,
    onSuccess: () => {
      setAccessToken(null);
      queryClient.removeQueries({ queryKey: ACCOUNT_QUERY_KEY });
    },
  });
}
