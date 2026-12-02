'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';

import { ChevronDownIcon, LogOutIcon } from '@/components/ui/icons';
import type { Account } from '@/lib/auth';
import { getFirstName } from '@/lib/names';
import { cn } from '@/lib/utils';

import { useLogout } from '../hooks/useLogout';
import { Avatar } from './Avatar';

const FOCUS_CLASSES =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

function menuItems(menu: HTMLElement | null) {
  return Array.from(
    menu?.querySelectorAll<HTMLElement>('[role="menuitem"]') ??
      /* istanbul ignore next -- only called while the menu is open */ [],
  );
}

/**
 * "Tolu ▾" in the portal header: a menu button (WAI-ARIA pattern) with the member's details and
 * Log out. Esc or a click outside closes it; the arrow keys move between items.
 */
export function UserMenu({ account }: { account: Account }) {
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonId = useId();
  const menuId = useId();
  const logout = useLogout();
  const firstName = getFirstName(account.fullName);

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
        <Avatar fullName={account.fullName} />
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
          className="absolute top-full right-0 z-50 mt-2 w-64 rounded-lg border border-border bg-background py-2 shadow-raised"
        >
          <div className="px-4 py-2">
            <p className="truncate text-label font-bold text-heading">{account.fullName}</p>
            <p className="truncate text-caption text-muted">{account.email}</p>
          </div>
          <div role="separator" className="my-2 border-t border-border" />
          <button
            type="button"
            role="menuitem"
            tabIndex={-1}
            onClick={() => logout.mutate()}
            disabled={logout.isPending}
            aria-busy={logout.isPending || undefined}
            className={cn(
              'flex w-full items-center gap-3 px-4 py-2 text-left text-body text-heading hover:bg-action-hover focus-visible:bg-action-hover disabled:cursor-progress',
              FOCUS_CLASSES,
              'focus-visible:-outline-offset-2',
            )}
          >
            <LogOutIcon className="size-4 text-muted" />
            {logout.isPending ? 'Logging out…' : 'Log out'}
          </button>
        </div>
      )}
    </div>
  );
}
