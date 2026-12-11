import Link from 'next/link';

import { cn } from '@/lib/utils';

export type SegmentedLink = { label: string; href: string };

type SegmentedLinksProps = {
  /** Names the navigation landmark, e.g. "Legal documents". */
  label: string;
  items: readonly SegmentedLink[];
  currentHref: string;
  className?: string;
};

/** Sibling pages as a pill group (legal pages): the current one is a filled pill. */
export function SegmentedLinks({ label, items, currentHref, className }: SegmentedLinksProps) {
  return (
    <nav aria-label={label} className={cn('scrollbar-none max-w-full overflow-x-auto', className)}>
      <ul className="inline-flex rounded-lg bg-background p-1">
        {items.map(({ label: itemLabel, href }) => {
          const isCurrent = href === currentHref;

          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={isCurrent ? 'page' : undefined}
                className={cn(
                  'flex h-11 press items-center rounded-md px-5 text-label font-medium whitespace-nowrap',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
                  isCurrent
                    ? 'bg-brand-deep text-on-brand'
                    : 'text-action-text hover:bg-action-hover active:bg-action-pressed',
                )}
              >
                {itemLabel}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
