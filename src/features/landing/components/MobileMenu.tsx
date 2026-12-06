'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useId, useRef, useState } from 'react';

import { ComingSoonButton } from '@/components/ui/ComingSoonButton';
import { CloseIcon, MenuIcon } from '@/components/ui/icons';
import { AUTH_LINKS } from '@/features/signup';
import { cn } from '@/lib/utils';

import { BOOK_CONSULTATION_LABEL, NAV_LINKS } from '../constants';

const FOCUS_CLASSES =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

/**
 * Header navigation below 1200px (not designed): a disclosure button that opens the links,
 * Sign in and the assessment CTA in a panel under the bar. Esc, a click outside, or moving to
 * another page closes it.
 */
export function MobileMenu() {
  const pathname = usePathname();
  // The page the menu was opened on: navigating anywhere else closes it without an effect.
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  const isOpen = openedOn === pathname;
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      setOpenedOn(null);
      buttonRef.current?.focus();
    }

    function handlePointerDown(event: PointerEvent) {
      const target = event.target as Node;
      if (!panelRef.current?.contains(target) && !buttonRef.current?.contains(target)) {
        setOpenedOn(null);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [isOpen]);

  function close() {
    setOpenedOn(null);
  }

  return (
    <div className="lg:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-label="Menu"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setOpenedOn(isOpen ? null : pathname)}
        className={cn(
          'flex size-11 items-center justify-center rounded-md text-foreground hover:bg-action-hover',
          FOCUS_CLASSES,
        )}
      >
        {isOpen ? <CloseIcon className="size-6" /> : <MenuIcon className="size-6" />}
      </button>

      <div
        ref={panelRef}
        id={panelId}
        hidden={!isOpen}
        className="absolute inset-x-0 top-full z-50 border-t border-border bg-surface px-6 pt-2 pb-6 shadow-raised md:px-10"
      >
        <nav aria-label="Main">
          <ul>
            {NAV_LINKS.map(({ label, href }) => {
              const isCurrent = href === pathname;

              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={isCurrent ? 'page' : undefined}
                    onClick={close}
                    className={cn(
                      'flex h-12 items-center border-l-2 pl-3 text-body-md text-action-text',
                      FOCUS_CLASSES,
                      isCurrent ? 'border-primary font-semibold' : 'border-transparent',
                    )}
                  >
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="mt-2 flex flex-col gap-3 border-t border-border pt-4">
          <Link
            href={AUTH_LINKS.login}
            onClick={close}
            className={cn(
              'flex h-12 items-center border-l-2 border-transparent pl-3 text-body-md font-semibold text-foreground',
              FOCUS_CLASSES,
            )}
          >
            Sign in
          </Link>
          <ComingSoonButton className="w-full text-label">
            {BOOK_CONSULTATION_LABEL}
          </ComingSoonButton>
        </div>
      </div>
    </div>
  );
}
