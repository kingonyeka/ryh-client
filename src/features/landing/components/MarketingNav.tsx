'use client';

import Link from 'next/link';
import { useId, type FocusEvent } from 'react';

import { ChevronDownIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import { NAV_LINKS } from '../constants';
import { isCurrentPage } from '../current-page';
import { useHeaderMenu } from '@/hooks/useHeaderMenu';

import { ServicesPanel } from './ServicesPanel';

const UNDERLINE_CLASSES = cn(
  'relative block rounded-sm py-2 text-body-md text-action-text',
  'after:absolute after:inset-x-0 after:bottom-0.5 after:h-0.5 after:bg-primary',
  // Hover draws the underline from left to right (instant with reduced motion).
  'after:origin-left after:transition-transform after:duration-300 after:ease-out motion-reduce:after:transition-none',
);
const FOCUS_CLASSES =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

/**
 * Desktop header links. The current page is underlined in orange; hover draws the underline in.
 * "Services" opens a panel across the page (WEB·S1), and is the current item on the program's page.
 */
export function MarketingNav() {
  const { pathname, isOpen, buttonRef, panelRef, toggle, close } = useHeaderMenu<HTMLDivElement>();
  const panelId = useId();

  // Tabbing past the last link closes the panel, rather than leaving it over the page.
  function handleBlur(event: FocusEvent) {
    const next = event.relatedTarget;
    if (next && !event.currentTarget.contains(next)) close();
  }

  return (
    <nav aria-label="Main">
      <ul className="flex items-center gap-6 xl:gap-9">
        {NAV_LINKS.map(({ label, href, hasMenu }) => {
          const isCurrent = isCurrentPage(href, pathname);

          if (hasMenu) {
            return (
              <li key={href} onBlur={handleBlur}>
                <button
                  ref={buttonRef}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  aria-current={isCurrent || undefined}
                  onClick={toggle}
                  className={cn('group flex items-center gap-1.5 rounded-sm', FOCUS_CLASSES)}
                >
                  <span
                    className={cn(
                      UNDERLINE_CLASSES,
                      isCurrent || isOpen
                        ? 'after:scale-x-100'
                        : 'after:scale-x-0 group-hover:after:scale-x-100',
                    )}
                  >
                    {label}
                  </span>
                  <ChevronDownIcon
                    className={cn(
                      'size-4 motion-safe:transition-transform',
                      isOpen && 'rotate-180 text-primary',
                    )}
                  />
                </button>
                {/* Placed against the header, so it spans the page and scrolls on short screens. */}
                <div
                  ref={panelRef}
                  id={panelId}
                  hidden={!isOpen}
                  className="absolute inset-x-0 top-full max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-border bg-background shadow-overlay motion-safe:animate-swap"
                >
                  {isOpen && <ServicesPanel from={pathname} onNavigate={close} />}
                </div>
              </li>
            );
          }

          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={isCurrent ? 'page' : undefined}
                className={cn(
                  UNDERLINE_CLASSES,
                  FOCUS_CLASSES,
                  // While the menu is open only Services is underlined (WEB·S1).
                  isCurrent && !isOpen
                    ? 'after:scale-x-100'
                    : 'after:scale-x-0 hover:after:scale-x-100',
                )}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
