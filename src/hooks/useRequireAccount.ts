'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { SIGNED_OUT_ROUTE } from '@/lib/auth';
import { withNext } from '@/lib/next-path';

import { useAccount } from './useAccount';

/**
 * The signed-in account for a portal page; signed-out visitors are sent to log in. Pages that
 * emails link to pass `returnTo`, so logging in brings people back to them.
 */
export function useRequireAccount(returnTo?: string) {
  const router = useRouter();
  const account = useAccount();
  // Also true right after "Logout" (the account is set to null); both go to log in.
  const isSignedOut = account.isSuccess && account.data === null;

  useEffect(() => {
    if (isSignedOut) router.replace(withNext(SIGNED_OUT_ROUTE, returnTo ?? null));
  }, [isSignedOut, returnTo, router]);

  return account;
}
