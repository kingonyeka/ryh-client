'use client';

import { useMutation, useQuery } from '@tanstack/react-query';

import { useStartSession } from '@/hooks/useStartSession';

import { confirmBookingLink, resendBookingLinkCode, startBookingLink } from '../api';
import type { CodeChannel } from '../types';

/**
 * Opens the booking email link: the API sends a code. Asked once per token (opening the link
 * again reuses the same code, so a reload or a second effect is safe).
 */
export function useBookingLink(token: string | undefined) {
  return useQuery({
    queryKey: ['booking-link', token],
    queryFn: () => startBookingLink(token ?? ''),
    enabled: Boolean(token),
    retry: false,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });
}

export function useResendBookingLinkCode() {
  return useMutation({
    mutationFn: ({ challengeId, channel }: { challengeId: string; channel?: CodeChannel }) =>
      resendBookingLinkCode(challengeId, channel),
  });
}

/** The code (and maybe a password): starts the session, kept for 30 days. */
export function useConfirmBookingLink() {
  const startSession = useStartSession();
  return useMutation({ mutationFn: confirmBookingLink, onSuccess: startSession });
}
