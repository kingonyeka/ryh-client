'use client';

import Link from 'next/link';
import { useId, useState } from 'react';

import { ButtonLink } from '@/components/ui/ButtonLink';
import { ChevronDownIcon, CloseIcon, MenuIcon } from '@/components/ui/icons';
import { PriceText } from '@/features/checkout';
import { cn } from '@/lib/utils';

import { BOOK_CONSULTATION_LABEL, CTA_ROUTES, NAV_LINKS } from '../constants';
import { isCurrentPage } from '../current-page';
import { getNextCohort } from '../content/cohort';
import { getServices, SERVICES_MENU } from '../content/services';
import { useHeaderMenu } from '@/hooks/useHeaderMenu';
import { HeaderAccountLink } from './HeaderAccountLink';

const FOCUS_CLASSES =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';
const ITEM_CLASSES = cn(
  'flex h-12 w-full items-center border-l-2 pl-3 text-body-md text-action-text',
  FOCUS_CLASSES,
);

type ServicesItemProps = { label: string; isCurrent: boolean; onNavigate: () => void };

/** WEB·S1 on phones (not designed): the services open under their item, one line each. */
function ServicesItem({ label, isCurrent, onNavigate }: ServicesItemProps) {
  const [isOpen, setIsOpen] = useState(false);
  const listId = useId();
  // Only ever rendered after a tap, so today's date can't differ from the server's.
  const [services] = useState(() => getServices(getNextCohort(new Date())));

  return (
    <li>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={listId}
        aria-current={isCurrent || undefined}
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          ITEM_CLASSES,
          isCurrent ? 'border-primary font-semibold' : 'border-transparent',
        )}
      >
        {label}
        <ChevronDownIcon
          className={cn(
            'mr-2 ml-auto size-5 motion-safe:transition-transform',
            isOpen && 'rotate-180 text-primary',
          )}
        />
      </button>
      <ul id={listId} hidden={!isOpen} className="pb-2 pl-3.5">
        {services.map(({ id, title, meta, price, href, more }) => (
          <li key={id}>
            {/* One link per row here: the program's page, to read before joining. */}
            <Link
              href={more?.href ?? href}
              onClick={onNavigate}
              className={cn(
                'mt-2 flex items-center justify-between gap-4 rounded-lg border border-border bg-background px-4 py-3',
                FOCUS_CLASSES,
              )}
            >
              <span className="min-w-0">
                <span className="block text-body font-semibold text-action-text">{title}</span>
                <span className="block text-caption text-muted">{meta}</span>
              </span>
              <span className="text-label text-action-text">
                <PriceText text={price} />
              </span>
            </Link>
          </li>
        ))}
        <li>
          <Link
            href={CTA_ROUTES.assessment}
            onClick={onNavigate}
            className={cn(
              'mt-2 block rounded-lg bg-navy-900 px-4 py-3 text-on-brand',
              FOCUS_CLASSES,
            )}
          >
            <span className="block text-body font-semibold">{SERVICES_MENU.help.title}</span>
            <span className="block text-caption text-on-brand-muted">{SERVICES_MENU.help.cta}</span>
          </Link>
        </li>
      </ul>
    </li>
  );
}

/**
 * Header navigation below 1200px (not designed): a disclosure button that opens the links,
 * Sign in and the booking CTA in a panel under the bar, which scrolls when it's taller than the
 * screen. Esc, a click outside, or moving to another page closes it.
 */
export function MobileMenu() {
  const { pathname, isOpen, buttonRef, panelRef, toggle, close } = useHeaderMenu<HTMLDivElement>();
  const panelId = useId();

  return (
    <div className="lg:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-label="Menu"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={toggle}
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
        className="absolute inset-x-0 top-full z-50 max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-border bg-surface px-6 pt-2 pb-6 shadow-raised md:px-10"
      >
        {isOpen && (
          <>
            <nav aria-label="Main">
              <ul>
                {NAV_LINKS.map(({ label, href, hasMenu }) => {
                  const isCurrent = isCurrentPage(href, pathname);

                  if (hasMenu) {
                    return (
                      <ServicesItem
                        key={href}
                        label={label}
                        isCurrent={isCurrent}
                        onNavigate={close}
                      />
                    );
                  }

                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        aria-current={isCurrent ? 'page' : undefined}
                        onClick={close}
                        className={cn(
                          ITEM_CLASSES,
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
              <HeaderAccountLink variant="menu" onNavigate={close} />
              <ButtonLink href={CTA_ROUTES.book} size="md" className="w-full text-label">
                {BOOK_CONSULTATION_LABEL}
              </ButtonLink>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
