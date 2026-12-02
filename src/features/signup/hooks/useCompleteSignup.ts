'use client';

import { useMutation } from '@tanstack/react-query';

import { useStartSession } from '@/hooks/useStartSession';

import { completeSignup } from '../api';
import type { CompleteSignupRequest } from '../types';

type CompleteSignupVariables = CompleteSignupRequest & { idempotencyKey: string };

/** Creates the account; the response signs the user in, so the session starts here. */
export function useCompleteSignup() {
  const startSession = useStartSession();

  return useMutation({
    mutationFn: ({ idempotencyKey, ...request }: CompleteSignupVariables) =>
      completeSignup(request, { idempotencyKey }),
    onSuccess: startSession,
  });
}
