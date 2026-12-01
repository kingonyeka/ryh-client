'use client';

import { redirect } from 'next/navigation';

import { SIGNUP_ROUTES } from '../constants';
import type { SignupState } from '../types';
import { useSignup } from './useSignup';

/**
 * For steps after the first: sends the user back to /signup when the data from earlier steps is
 * missing (a refresh or a direct visit clears the in-memory state by design).
 */
export function useRequiredSignupState<Key extends keyof SignupState>(keys: readonly Key[]) {
  const { state, update } = useSignup();
  if (keys.some((key) => state[key] === undefined)) {
    redirect(SIGNUP_ROUTES.details);
  }
  // Safe after the check above: every key in `keys` is defined.
  return { state: state as SignupState & Required<Pick<SignupState, Key>>, update };
}
