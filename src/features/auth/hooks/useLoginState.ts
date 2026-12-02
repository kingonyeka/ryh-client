'use client';

import { redirect } from 'next/navigation';
import { use } from 'react';

import { LoginContext } from '../components/LoginProvider';
import { LOGIN_ROUTES } from '../constants';
import type { LoginState } from '../types';

export function useLoginState() {
  const context = use(LoginContext);
  if (!context) {
    throw new Error('useLoginState must be used inside <LoginProvider>.');
  }
  return context;
}

/**
 * For screens after a form: sends the user back to it (`/login` unless given) when the data they
 * need is missing (a refresh or a direct visit clears the in-memory state by design).
 */
export function useRequiredLoginState<Key extends keyof LoginState>(
  keys: readonly Key[],
  redirectTo: string = LOGIN_ROUTES.login,
) {
  const { state, update } = useLoginState();
  if (keys.some((key) => state[key] === undefined)) {
    redirect(redirectTo);
  }
  // Safe after the check above: every key in `keys` is defined.
  return { state: state as LoginState & Required<Pick<LoginState, Key>>, update };
}
