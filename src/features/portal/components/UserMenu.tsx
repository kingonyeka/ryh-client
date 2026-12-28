'use client';

import Link from 'next/link';

import { Avatar } from '@/components/ui/Avatar';
import {
  CalendarIcon,
  ChevronDownIcon,
  CompassIcon,
  DocumentIcon,
  GearIcon,
  LogOutIcon,
  ScaleIcon,
} from '@/components/ui/icons';
import { tourTarget, useTour } from '@/features/tour';
import { useLogout } from '@/hooks/useLogout';
import { useMenu } from '@/hooks/useMenu';
import type { Account } from '@/lib/auth';
import { cn } from '@/lib/utils';

import { PORTAL_ACTIONS, PROFILE_ROUTE } from '../constants';

const FOCUS_CLASSES =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

const ITEM_CLASSES = cn(
  'flex h-10 w-full items-center gap-3 px-4 text-left text-body-sm hover:bg-action-hover focus-visible:bg-action-hover',
  FOCUS_CLASSES,
  'focus-visible:-outline-offset-2',
);

/**
 * "Tolu ▾" in the portal header (P2·45, Frame 18): a menu button (WAI-ARIA pattern) with Profile &
 * Settings, My notes (MN·08), My Calendar, My weight journey, Help & tour and Logout. Esc or a
 * click outside closes it; the arrow keys move between items.
 */
export function UserMenu({ account }: { account: Account }) {
  const { isOpen, close, buttonRef, menuRef, buttonProps, menuProps } = useMenu();
  const logout = useLogout();
  const tour = useTour();
  const { firstName } = account;

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        {...buttonProps}
        {...tourTarget('user-menu')}
        aria-label={`${firstName}, account menu`}
        className={cn(
          'flex items-center gap-2 rounded-full text-body font-bold text-on-brand lg:h-11 lg:rounded-lg lg:border lg:border-on-brand/20 lg:bg-on-brand/5 lg:pr-4 lg:pl-3',
          FOCUS_CLASSES,
        )}
      >
        <Avatar fullName={account.fullName} src={account.avatarUrl} />
        <span className="hidden lg:inline">{firstName}</span>
        <ChevronDownIcon className="hidden size-4 text-on-brand-muted lg:block" />
      </button>
      {isOpen && (
        <div
          ref={menuRef}
          {...menuProps}
          className="absolute top-full right-0 z-50 mt-2 min-w-40 rounded-lg bg-background py-1 whitespace-nowrap shadow-raised"
        >
          <Link
            href={PROFILE_ROUTE}
            role="menuitem"
            tabIndex={-1}
            onClick={close}
            className={cn(ITEM_CLASSES, 'text-foreground')}
          >
            <GearIcon className="size-5" />
            Profile &amp; Settings
          </Link>
          <Link
            href={PORTAL_ACTIONS.notes}
            role="menuitem"
            tabIndex={-1}
            onClick={close}
            className={cn(ITEM_CLASSES, 'text-foreground')}
          >
            <DocumentIcon className="size-5" />
            My notes
          </Link>
          <Link
            href={PORTAL_ACTIONS.calendar}
            role="menuitem"
            tabIndex={-1}
            onClick={close}
            className={cn(ITEM_CLASSES, 'text-foreground')}
          >
            <CalendarIcon className="size-5" />
            My Calendar
          </Link>
          <Link
            href={PORTAL_ACTIONS.weight}
            role="menuitem"
            tabIndex={-1}
            onClick={close}
            className={cn(ITEM_CLASSES, 'text-foreground')}
          >
            <ScaleIcon className="size-5" />
            My weight journey
          </Link>
          <button
            type="button"
            role="menuitem"
            tabIndex={-1}
            onClick={() => {
              close();
              tour.start({ isReplay: true });
            }}
            className={cn(ITEM_CLASSES, 'text-foreground')}
          >
            <CompassIcon className="size-5" />
            Help &amp; tour
          </button>
          <div role="separator" className="mx-4 my-1 border-t border-border" />
          <button
            type="button"
            role="menuitem"
            tabIndex={-1}
            onClick={() => logout.mutate()}
            disabled={logout.isPending}
            aria-busy={logout.isPending || undefined}
            className={cn(ITEM_CLASSES, 'text-error-600 disabled:cursor-progress')}
          >
            <LogOutIcon className="size-5" />
            {logout.isPending ? 'Logging out…' : 'Logout'}
          </button>
        </div>
      )}
    </div>
  );
}
