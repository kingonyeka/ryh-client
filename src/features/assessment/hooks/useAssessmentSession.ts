'use client';

import { useGuestSession } from '@/features/checkout';
import { useAccount } from '@/hooks/useAccount';

/**
 * The assessment this tab is working on. Ready once sessionStorage has been read and a member's
 * session has been restored after a reload, so their requests carry the access token.
 */
export function useAssessmentSession() {
  const guestSession = useGuestSession();
  const account = useAccount();

  return {
    assessmentId: guestSession.assessmentId,
    isReady: guestSession.isReady && !account.isPending,
  };
}
