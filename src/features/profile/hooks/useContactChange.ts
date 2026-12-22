'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { ACCOUNT_QUERY_KEY, type Account } from '@/lib/auth';

import { requestContactChange, verifyContactChange, type ContactKind } from '../api';

/** "Send code" (and "Send a new code") for a new email or mobile number. */
export function useRequestContactChange(kind: ContactKind) {
  return useMutation({ mutationFn: (value: string) => requestContactChange(kind, value) });
}

/** "Confirm": the account comes back with the new detail, which every page then shows. */
export function useVerifyContactChange(kind: ContactKind) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (code: string) => verifyContactChange(kind, code),
    onSuccess: (account: Account) => queryClient.setQueryData(ACCOUNT_QUERY_KEY, account),
  });
}
