'use client';

import { useMutation } from '@tanstack/react-query';

import { startSignup } from '../api';
import type { SignupDetails } from '../schemas';

type StartSignupVariables = {
  details: SignupDetails;
  idempotencyKey: string;
};

export function useStartSignup() {
  return useMutation({
    mutationFn: ({ details, idempotencyKey }: StartSignupVariables) =>
      startSignup(details, { idempotencyKey }),
  });
}
