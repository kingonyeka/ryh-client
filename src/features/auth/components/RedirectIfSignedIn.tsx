'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { useAccount } from '@/hooks/useAccount';

import { HOME_ROUTE } from '../constants';

/**
 * Sends a member who is already signed in from log in, sign-up or forgot password to home. The
 * page shows as normal while the session is checked; signed out or offline, it simply stays.
 */
export function RedirectIfSignedIn() {
  const router = useRouter();
  const { data: account } = useAccount();

  useEffect(() => {
    if (account) router.replace(HOME_ROUTE);
  }, [account, router]);

  return null;
}
