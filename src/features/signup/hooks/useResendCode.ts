'use client';

import { useMutation } from '@tanstack/react-query';

import { resendCode } from '../api';

export function useResendCode() {
  return useMutation({ mutationFn: resendCode });
}
