'use client';

import { useMutation } from '@tanstack/react-query';

import { requestSignInLink } from '../api';

/** Sends (or resends) the sign-in link email. */
export function useSendSignInLink() {
  return useMutation({ mutationFn: requestSignInLink });
}
