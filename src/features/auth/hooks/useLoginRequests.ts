'use client';

import { useLogin } from './useLogin';
import { useSendSignInLink } from './useSendSignInLink';

/**
 * The two things /login can ask the API for: log in with a password, or email a sign-in link.
 * Only one error shows at a time, from whichever request failed.
 */
export function useLoginRequests() {
  const login = useLogin();
  const signInLink = useSendSignInLink();

  function clearErrors() {
    if (login.isError) login.reset();
    if (signInLink.isError) signInLink.reset();
  }

  return {
    login,
    signInLink,
    error: login.isError ? login.error : signInLink.isError ? signInLink.error : undefined,
    clearErrors,
  };
}
