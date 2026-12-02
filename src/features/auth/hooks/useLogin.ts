'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { ACCOUNT_QUERY_KEY, startSession, type SessionResponse } from '@/lib/auth';

import { login } from '../api';

/** Logs in and starts the session. Any account cached from an earlier session is dropped. */
export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: login,
    onSuccess: (session: SessionResponse) => {
      startSession(session);
      queryClient.removeQueries({ queryKey: ACCOUNT_QUERY_KEY });
    },
  });
}
