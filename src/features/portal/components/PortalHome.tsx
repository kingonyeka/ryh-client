'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { getFirstName } from '@/lib/names';

import { SIGNED_OUT_ROUTE } from '../constants';
import { useAccount } from '../hooks/useAccount';

/** Placeholder home until D·00's content is built (slice 7): greeting and intro line. */
export function PortalHome() {
  const router = useRouter();
  const account = useAccount();
  // Also true right after "Log out" (the account is set to null); both go to log in.
  const isSignedOut = account.isSuccess && account.data === null;

  useEffect(() => {
    if (isSignedOut) router.replace(SIGNED_OUT_ROUTE);
  }, [isSignedOut, router]);

  const name = account.data ? getFirstName(account.data.fullName) : undefined;

  return (
    <main className="flex-1 px-6 py-12 md:px-8 lg:px-20">
      <h1 className="text-h1-mobile font-bold text-heading md:text-h1">
        {name ? `Welcome, ${name}` : 'Welcome'}
      </h1>

      {account.isPending && (
        <p role="status" className="mt-2 text-body-lg text-muted">
          Loading your account…
        </p>
      )}

      {account.isError && (
        <Alert tone="error" title="We couldn't load your account" className="mt-5 max-w-140">
          Please check your connection and try again.
          <Button
            variant="secondary"
            size="md"
            onClick={() => account.refetch()}
            className="mt-3 flex"
          >
            Try again
          </Button>
        </Alert>
      )}

      {account.data && (
        <p className="mt-2 text-body-lg text-muted">
          Your account is ready. Nothing booked yet, so here&apos;s the best place to start.
        </p>
      )}
    </main>
  );
}
