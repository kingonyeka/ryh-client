import Link from 'next/link';

import type { ComponentType } from 'react';

import type { IconProps } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

export type SegmentedLink = {
  label: string;
  href: string;
  /** A small icon before the label (Learn's Courses and Coaching). */
  icon?: ComponentType<IconProps>;
};

// `pill`: legal pages' tall pills. `solid`: the size of Learn's filters (SegmentedControl solid).
const TONES = {
  pill: {
    track: 'rounded-lg',
    item: 'h-11 rounded-md px-5 text-label font-medium',
    rest: 'text-action-text',
  },
  solid: {
    track: 'rounded-md border border-border',
    item: 'h-9 rounded-md px-4 text-body font-semibold',
    rest: 'text-heading',
  },
} as const;

type SegmentedLinksProps = {
  /** Names the navigation landmark, e.g. "Legal documents". */
  label: string;
  items: readonly SegmentedLink[];
  currentHref: string;
  tone?: keyof typeof TONES;
  className?: string;
};

/** Sibling pages as a pill group (legal pages): the current one is a filled pill. */
export function SegmentedLinks({
  label,
  items,
  currentHref,
  tone = 'pill',
  className,
}: SegmentedLinksProps) {
  return (
    <nav aria-label={label} className={cn('scrollbar-none max-w-full overflow-x-auto', className)}>
      <ul className={cn('inline-flex bg-background p-1', TONES[tone].track)}>
        {items.map(({ label: itemLabel, href, icon: Icon }) => {
          const isCurrent = href === currentHref;

          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={isCurrent ? 'page' : undefined}
                className={cn(
                  'flex press items-center gap-2 whitespace-nowrap',
                  TONES[tone].item,
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
                  isCurrent
                    ? 'bg-brand-deep text-on-brand'
                    : cn(TONES[tone].rest, 'hover:bg-action-hover active:bg-action-pressed'),
                )}
              >
                {Icon && <Icon className="size-4" />}
                {itemLabel}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
