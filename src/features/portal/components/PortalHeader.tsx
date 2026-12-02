'use client';

import { BellIcon } from '@/components/ui/icons';
import { Logo } from '@/components/ui/Logo';

import { HOME_ROUTE } from '../constants';
import { useAccount } from '../hooks/useAccount';
import { PortalTabs } from './PortalTabs';
import { UserMenu } from './UserMenu';

/**
 * D·00 top bar: logo, tabs (from 1200px; below that they sit in the bottom bar), a bell that
 * isn't live yet, and the member's menu once their account has loaded.
 */
export function PortalHeader() {
  const account = useAccount();

  return (
    <header className="relative z-30 flex h-18 shrink-0 items-center justify-between gap-4 bg-brand px-6 md:px-8 lg:px-12">
      <Logo className="h-8 lg:h-10" />
      <PortalTabs variant="top" currentHref={HOME_ROUTE} />
      <div className="flex items-center gap-3">
        {/* Notifications aren't built yet. */}
        <button
          type="button"
          disabled
          aria-label="Notifications"
          className="flex size-10 items-center justify-center rounded-lg text-on-brand-muted lg:size-11 lg:border lg:border-on-brand/20 lg:bg-on-brand/5"
        >
          <BellIcon className="size-5" />
        </button>
        {account.data ? (
          <UserMenu account={account.data} />
        ) : (
          // Holds the menu's place while the account loads, so the bar doesn't shift.
          <span aria-hidden="true" className="size-8 rounded-full border border-on-brand/20" />
        )}
      </div>
    </header>
  );
}
