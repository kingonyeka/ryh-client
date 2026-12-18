'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

import { useToast } from '@/components/ui/ToastProvider';
import { clearGuestSession } from '@/features/checkout';
import { ACCOUNT_QUERY_KEY, forgetMemberData, logout, SIGNED_OUT_ROUTE } from '@/lib/auth';

export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const toast = useToast();

  return useMutation({
    mutationFn: logout,
    // Signed out either way (the token is already gone from memory). Setting the account to
    // null, rather than removing it, avoids loading it again while this page is still open.
    onSettled: () => {
      queryClient.setQueryData(ACCOUNT_QUERY_KEY, null);
      forgetMemberData(queryClient);
      clearGuestSession();
      // LI·07 draws no toast; placeholder copy until the design arrives.
      toast.show({ title: 'Logged out', description: "You've been logged out safely." });
      router.push(SIGNED_OUT_ROUTE);
    },
  });
}
