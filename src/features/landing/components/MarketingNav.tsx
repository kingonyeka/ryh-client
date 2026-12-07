'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { cn } from '@/lib/utils';

import { NAV_LINKS } from '../constants';

/** Desktop header links. The current page is underlined in orange; hover draws the underline in. */
export function MarketingNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Main">
      <ul className="flex items-center gap-6 xl:gap-10">
        {NAV_LINKS.map(({ label, href }) => {
          const isCurrent = href === pathname;

          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={isCurrent ? 'page' : undefined}
                className={cn(
                  'relative block rounded-sm py-2 text-body-md text-action-text',
                  'after:absolute after:inset-x-0 after:bottom-0.5 after:h-0.5 after:bg-primary',
                  // Hover draws the underline from left to right (instant with reduced motion).
                  'after:origin-left after:transition-transform after:duration-300 after:ease-out motion-reduce:after:transition-none',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
                  isCurrent ? 'after:scale-x-100' : 'after:scale-x-0 hover:after:scale-x-100',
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
