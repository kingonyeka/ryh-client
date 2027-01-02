'use client';

import { usePathname } from 'next/navigation';

import { ButtonLink } from '@/components/ui/ButtonLink';
import { Logo } from '@/components/ui/Logo';
import { Skeleton } from '@/components/ui/Skeleton';
import { isMessageOnScreen } from '@/features/messages';
import { NotificationBell } from '@/features/notifications';
import { useAccount } from '@/hooks/useAccount';

import { PortalTabs } from './PortalTabs';
import { UserMenu } from './UserMenu';

/**
 * D·00 top bar: logo, tabs (from 1200px; below that they sit in the bottom bar), and once the
 * account has loaded, the notifications bell and the member's menu.
 */
export function PortalHeader() {
  const account = useAccount();
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 flex h-18 shrink-0 items-center justify-between gap-4 bg-brand px-6 md:px-8 lg:px-page print:hidden">
      <Logo className="h-8 lg:h-10" />
      <PortalTabs variant="top" />
      <div className="flex items-center gap-3">
        {account.data && (
          <NotificationBell isOnScreen={(link) => isMessageOnScreen(link, pathname)} />
        )}
        {account.data ? (
          <UserMenu account={account.data} />
        ) : account.isSuccess ? (
          // Someone opening a shared certificate without an account.
          <ButtonLink href="/login" variant="secondary" size="sm">
            Log in
          </ButtonLink>
        ) : (
          // The menu's shape shimmers while the account loads, so the bar doesn't shift.
          <span
            aria-hidden="true"
            className="flex items-center gap-2 lg:h-11 lg:rounded-lg lg:border lg:border-on-brand/20 lg:bg-on-brand/5 lg:pr-4 lg:pl-3"
          >
            <Skeleton tone="brand" className="size-8 rounded-full" />
            <Skeleton tone="brand" className="hidden h-4 w-16 rounded-sm lg:block" />
          </span>
        )}
      </div>
    </header>
  );
}
