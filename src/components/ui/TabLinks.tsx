'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ComponentType } from 'react';

import type { IconProps } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

export type TabLink = {
  href: string;
  label: string;
  icon: ComponentType<IconProps>;
};

type TabLinksProps = {
  /** Names the navigation landmark, e.g. "Settings". */
  label: string;
  items: readonly TabLink[];
  className?: string;
};

/**
 * Tabs that are links to sibling pages, underlined when current. A row from `md`; on small
 * screens a stacked list, so long labels never scroll out of view.
 */
export function TabLinks({ label, items, className }: TabLinksProps) {
  const pathname = usePathname();

  return (
    <nav aria-label={label} className={cn('border-b border-border', className)}>
      <ul className="flex flex-col items-start md:flex-row md:items-stretch">
        {items.map(({ href, label: itemLabel, icon: Icon }) => {
          const isCurrent = href === pathname;

          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={isCurrent ? 'page' : undefined}
                className={cn(
                  'flex h-15 press items-center gap-2 border-b-2 px-4 text-body md:-mb-px md:h-12',
                  'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus',
                  isCurrent
                    ? 'border-primary font-semibold text-foreground'
                    : 'border-transparent font-medium text-muted hover:text-foreground',
                )}
              >
                <Icon className="size-4" />
                {itemLabel}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
