'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { useAccount } from '@/hooks/useAccount';
import { useNextPath } from '@/hooks/useNextPath';

import { HOME_ROUTE } from '../constants';

/**
 * Sends a member who is already signed in from log in, sign-up or forgot password to home (or to
 * `?next=`). The
 * page shows as normal while the session is checked; signed out or offline, it simply stays.
 */
export function RedirectIfSignedIn() {
  const router = useRouter();
  const { data: account } = useAccount();
  const next = useNextPath();

  useEffect(() => {
    if (account) router.replace(next ?? HOME_ROUTE);
  }, [account, next, router]);

  return null;
}
