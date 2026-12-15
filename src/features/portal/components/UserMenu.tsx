'use client';

import Link from 'next/link';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';

import { Avatar } from '@/components/ui/Avatar';
import { CalendarIcon, ChevronDownIcon, GearIcon, LogOutIcon } from '@/components/ui/icons';
import { useLogout } from '@/hooks/useLogout';
import type { Account } from '@/lib/auth';
import { cn } from '@/lib/utils';

import { PROFILE_ROUTE, UPCOMING_PAGES } from '../constants';

const FOCUS_CLASSES =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

const ITEM_CLASSES = cn(
  'flex h-10 w-full items-center gap-3 px-4 text-left text-body-sm hover:bg-action-hover focus-visible:bg-action-hover',
  FOCUS_CLASSES,
  'focus-visible:-outline-offset-2',
);

function menuItems(menu: HTMLElement | null) {
  return Array.from(
    menu?.querySelectorAll<HTMLElement>('[role="menuitem"]') ??
      /* istanbul ignore next -- only called while the menu is open */ [],
  );
}

/**
 * "Tolu ▾" in the portal header (P2·45, Frame 18): a menu button (WAI-ARIA pattern) with Profile &
 * Settings, My Calendar (once its page exists) and Logout. Esc or a click outside closes it; the arrow keys move between items.
 */
export function UserMenu({ account }: { account: Account }) {
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonId = useId();
  const menuId = useId();
  const logout = useLogout();
  const { firstName } = account;

  // Opening moves focus into the menu, to its first item.
  useEffect(() => {
    if (isOpen) menuItems(menuRef.current)[0]?.focus();
  }, [isOpen]);

  // A click or tap anywhere else closes the menu.
  useEffect(() => {
    if (!isOpen) return;
    function handlePointerDown(event: PointerEvent) {
      const target = event.target as Node;
      if (!menuRef.current?.contains(target) && !buttonRef.current?.contains(target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [isOpen]);

  function closeAndReturnFocus() {
    setIsOpen(false);
    buttonRef.current?.focus();
  }

  function handleButtonKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setIsOpen(true);
    }
  }

  function handleMenuKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const items = menuItems(menuRef.current);
    const index = items.indexOf(document.activeElement as HTMLElement);
    switch (event.key) {
      case 'Escape':
        event.preventDefault();
        closeAndReturnFocus();
        break;
      case 'Tab':
        setIsOpen(false);
        break;
      case 'ArrowDown':
        event.preventDefault();
        items[(index + 1) % items.length]?.focus();
        break;
      case 'ArrowUp':
        event.preventDefault();
        items[(index - 1 + items.length) % items.length]?.focus();
        break;
      case 'Home':
        event.preventDefault();
        items[0]?.focus();
        break;
      case 'End':
        event.preventDefault();
        items.at(-1)?.focus();
        break;
    }
  }

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        id={buttonId}
        type="button"
        aria-label={`${firstName}, account menu`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        onClick={() => setIsOpen((open) => !open)}
        onKeyDown={handleButtonKeyDown}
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
          id={menuId}
          role="menu"
          aria-labelledby={buttonId}
          onKeyDown={handleMenuKeyDown}
          className="absolute top-full right-0 z-50 mt-2 min-w-40 rounded-lg bg-background py-1 whitespace-nowrap shadow-raised"
        >
          <Link
            href={PROFILE_ROUTE}
            role="menuitem"
            tabIndex={-1}
            onClick={() => setIsOpen(false)}
            className={cn(ITEM_CLASSES, 'text-foreground')}
          >
            <GearIcon className="size-5" />
            Profile &amp; Settings
          </Link>
          {UPCOMING_PAGES.calendar && (
            <Link
              href={UPCOMING_PAGES.calendar}
              role="menuitem"
              tabIndex={-1}
              onClick={() => setIsOpen(false)}
              className={cn(ITEM_CLASSES, 'text-foreground')}
            >
              <CalendarIcon className="size-5" />
              My Calendar
            </Link>
          )}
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
