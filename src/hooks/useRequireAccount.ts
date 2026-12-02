'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { SIGNED_OUT_ROUTE } from '@/lib/auth';

import { useAccount } from './useAccount';

/** The signed-in account for a portal page; signed-out visitors are sent to log in. */
export function useRequireAccount() {
  const router = useRouter();
  const account = useAccount();
  // Also true right after "Logout" (the account is set to null); both go to log in.
  const isSignedOut = account.isSuccess && account.data === null;

  useEffect(() => {
    if (isSignedOut) router.replace(SIGNED_OUT_ROUTE);
  }, [isSignedOut, router]);

  return account;
}
