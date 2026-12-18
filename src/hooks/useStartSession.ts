'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';

import { claimGuestAssessment } from '@/features/checkout';
import {
  ACCOUNT_QUERY_KEY,
  forgetMemberData,
  startSession,
  type SessionResponse,
} from '@/lib/auth';

/**
 * Starts the session from a sign-in response and drops the account cached before it (signed out,
 * or someone else's) with everything loaded for it: an ended session isn't always a "Logout". An
 * assessment taken as a guest in this tab then moves onto the account.
 */
export function useStartSession() {
  const queryClient = useQueryClient();

  return useCallback(
    (session: SessionResponse) => {
      startSession(session);
      queryClient.removeQueries({ queryKey: ACCOUNT_QUERY_KEY });
      forgetMemberData(queryClient);
      void claimGuestAssessment();
    },
    [queryClient],
  );
}
