'use client';

import { useMutation } from '@tanstack/react-query';

import { completeSignup } from '../api';
import type { CompleteSignupRequest } from '../types';

type CompleteSignupVariables = CompleteSignupRequest & { idempotencyKey: string };

export function useCompleteSignup() {
  return useMutation({
    mutationFn: ({ idempotencyKey, ...request }: CompleteSignupVariables) =>
      completeSignup(request, { idempotencyKey }),
  });
}
