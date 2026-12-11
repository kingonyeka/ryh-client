'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';

import { claimGuestAssessment } from '@/features/checkout';
import { ACCOUNT_QUERY_KEY, startSession, type SessionResponse } from '@/lib/auth';

/**
 * Starts the session from a sign-in response and drops any account cached before it (signed
 * out, or someone else's), so home loads the new one instead of reusing a stale answer. An
 * assessment taken as a guest in this tab then moves onto the account.
 */
export function useStartSession() {
  const queryClient = useQueryClient();

  return useCallback(
    (session: SessionResponse) => {
      startSession(session);
      queryClient.removeQueries({ queryKey: ACCOUNT_QUERY_KEY });
      void claimGuestAssessment();
    },
    [queryClient],
  );
}
