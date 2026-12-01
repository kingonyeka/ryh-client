'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

import { logout } from '@/lib/auth';

import { LANDING_ROUTE } from '../constants';
import { ACCOUNT_QUERY_KEY } from './useAccount';

export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: logout,
    // Signed out either way (the token is already gone from memory). Setting the account to
    // null, rather than removing it, avoids loading it again while this page is still open.
    onSettled: () => {
      queryClient.setQueryData(ACCOUNT_QUERY_KEY, null);
      router.push(LANDING_ROUTE);
    },
  });
}
