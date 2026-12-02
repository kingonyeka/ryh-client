'use client';

import type { ReactNode } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { LogOutIcon } from '@/components/ui/icons';
import { TabLinks } from '@/components/ui/TabLinks';
import { useLogout } from '@/hooks/useLogout';
import { useRequireAccount } from '@/hooks/useRequireAccount';

import { PROFILE_TABS } from '../constants';

/**
 * P2·45 frame shared by every settings tab: title, Sign out and the tab bar. The tab's page shows
 * once the account has loaded; signed-out visitors are sent to log in.
 */
export function ProfileLayout({ children }: { children: ReactNode }) {
  const account = useRequireAccount();
  const logout = useLogout();

  return (
    <main className="flex-1 px-6 pt-14 pb-10 md:px-8 md:pt-8">
      <div className="mx-auto w-full max-w-220">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h1 className="text-h2 font-bold text-heading md:text-h1">Profile &amp; settings</h1>
            <p className="text-body-lg text-muted">
              Keep your details up to date so we can reach you.
            </p>
          </div>
          <button
            type="button"
            onClick={() => logout.mutate()}
            disabled={logout.isPending}
            aria-busy={logout.isPending || undefined}
            className="flex shrink-0 items-center gap-2 rounded-md text-body text-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-progress"
          >
            <LogOutIcon className="size-4" />
            {logout.isPending ? 'Signing out…' : 'Sign out'}
          </button>
        </div>

        <TabLinks label="Settings" items={PROFILE_TABS} className="mt-4 md:mt-6" />

        <div className="mt-6">
          {account.isPending && (
            <p role="status" className="text-body text-muted">
              Loading your account…
            </p>
          )}

          {account.isError && (
            <Alert tone="error" title="We couldn't load your account">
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

          {account.data && children}
        </div>
      </div>
    </main>
  );
}
