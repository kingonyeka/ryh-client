'use client';

import { useMutation } from '@tanstack/react-query';

import { verifyCode } from '../api';

export function useVerifyCode() {
  return useMutation({ mutationFn: verifyCode });
}
