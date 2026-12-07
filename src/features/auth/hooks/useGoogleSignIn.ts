'use client';

import { useMutation } from '@tanstack/react-query';

import { useStartSession } from '@/hooks/useStartSession';

import { signInWithGoogle } from '../api';

/** Signs in (or up) with Google's ID token and starts the session. */
export function useGoogleSignIn() {
  const startSession = useStartSession();

  return useMutation({ mutationFn: signInWithGoogle, onSuccess: startSession });
}
