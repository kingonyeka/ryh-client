'use client';

import { useMutation } from '@tanstack/react-query';

import { useStartSession } from '@/hooks/useStartSession';

import { login } from '../api';

/** Logs in and starts the session. */
export function useLogin() {
  const startSession = useStartSession();

  return useMutation({ mutationFn: login, onSuccess: startSession });
}
