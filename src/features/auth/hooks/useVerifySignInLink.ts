'use client';

import { skipToken, useQuery, useQueryClient } from '@tanstack/react-query';

import { ACCOUNT_QUERY_KEY, startSession } from '@/lib/auth';

import { verifySignInLink } from '../api';

const SIGN_IN_LINK_QUERY_KEY = 'sign-in-link';

/**
 * Signs in with the emailed link once, when the page opens, and starts the session. No retries
 * or refetches: the token works once, so asking again would only say it's used. Concurrent
 * mounts (React's dev double render) share the one request.
 */
export function useVerifySignInLink(token: string | undefined) {
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: [SIGN_IN_LINK_QUERY_KEY, token],
    // No token in the URL: nothing to sign in with.
    queryFn: token
      ? async () => {
          const session = await verifySignInLink(token);
          startSession(session);
          // Drop any account cached from an earlier session.
          queryClient.removeQueries({ queryKey: ACCOUNT_QUERY_KEY });
          return session;
        }
      : skipToken,
    retry: false,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
}
