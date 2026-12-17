'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { ACCOUNT_QUERY_KEY, forgetMemberData, setAccessToken } from '@/lib/auth';

import { resetPassword } from '../api';

/**
 * Sets the new password. The API signs every device out, this one included, so the in-memory
 * session and everything loaded for the member go too.
 */
export function useResetPassword() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: resetPassword,
    onSuccess: () => {
      setAccessToken(null);
      queryClient.removeQueries({ queryKey: ACCOUNT_QUERY_KEY });
      forgetMemberData(queryClient);
    },
  });
}
