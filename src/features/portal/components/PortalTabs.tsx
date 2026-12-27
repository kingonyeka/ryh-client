'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { useInbox } from '@/features/messages';
import { tourTarget } from '@/features/tour';
import { useAccount } from '@/hooks/useAccount';
import { cn } from '@/lib/utils';

import { PORTAL_ACTIONS, PORTAL_TABS } from '../constants';

const FOCUS_CLASSES =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

/** A tab stays current on the pages under it: /consultations/:id is in Consultations. */
const isUnder = (pathname: string, href: string | undefined) =>
  href !== undefined && (pathname === href || pathname.startsWith(`${href}/`));

/** On the Messages tab while the care team has written something unread. */
function UnreadDot() {
  const account = useAccount();
  const inbox = useInbox(Boolean(account.data));
  const unread = inbox.data?.unread ?? 0;
  if (unread === 0) return null;
  return (
    <span className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-primary ring-2 ring-brand">
      <span className="sr-only">{unread} unread</span>
    </span>
  );
}

type PortalTabsProps = {
  /** "top": D·00's tab group in the header (≥1200px). "bottom": M·LI·06's tab bar below that. */
  variant: 'top' | 'bottom';
};

/**
 * The portal's main navigation; the tab for the page being shown is marked current (none on pages
 * outside the tabs, such as Profile). Tabs without a page yet are disabled links: announced, but
 * not focusable or clickable.
 */
export function PortalTabs({ variant }: PortalTabsProps) {
  const pathname = usePathname();
  const isTop = variant === 'top';

  return (
    <nav
      aria-label="Main"
      className={cn(
        // Centred on the page, whatever the widths on either side (D·00).
        isTop
          ? 'hidden lg:absolute lg:left-1/2 lg:block lg:-translate-x-1/2'
          : // Tighter under 384px, where "Consultations" and four more tabs only just fit.
            'fixed inset-x-0 bottom-0 z-40 bg-brand px-2 pt-3 pb-6 min-[24rem]:px-6 md:px-8 lg:hidden print:hidden',
      )}
    >
      <ul
        className={cn(
          'flex items-center',
          isTop ? 'gap-1 rounded-lg bg-on-brand/10 p-1' : 'justify-between',
        )}
      >
        {PORTAL_TABS.map(({ label, icon: Icon, href, tourTarget: target, alsoUnder = [] }) => {
          const isCurrent = [href, ...alsoUnder].some((path) => isUnder(pathname, path));
          const content = (
            <>
              <span className="relative">
                <Icon
                  className={cn('size-5', isCurrent ? 'text-primary' : 'text-on-brand-muted')}
                />
                {href === PORTAL_ACTIONS.messages && !isCurrent && <UnreadDot />}
              </span>
              {/* Bottom bar: only the current tab shows its label (M·LI·06). */}
              <span className={cn(!isTop && !isCurrent && 'sr-only')}>{label}</span>
            </>
          );
          const tabClasses = cn(
            'flex h-10 items-center gap-2 rounded-md text-label',
            isTop ? 'px-5' : isCurrent ? 'px-2 min-[24rem]:px-4' : 'w-10 justify-center',
            isCurrent
              ? 'bg-background font-semibold text-foreground'
              : 'font-medium text-on-brand-muted',
          );

          return (
            <li key={label} {...(target && tourTarget(target))}>
              {href ? (
                <Link
                  href={href}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={cn(tabClasses, FOCUS_CLASSES)}
                >
                  {content}
                </Link>
              ) : (
                <span role="link" aria-disabled="true" className={cn(tabClasses, 'cursor-default')}>
                  {content}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
