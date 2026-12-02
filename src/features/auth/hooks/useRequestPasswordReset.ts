'use client';

import { useMutation } from '@tanstack/react-query';

import { requestPasswordReset } from '../api';

/** Sends (or resends) the reset-password email. */
export function useRequestPasswordReset() {
  return useMutation({ mutationFn: requestPasswordReset });
}
