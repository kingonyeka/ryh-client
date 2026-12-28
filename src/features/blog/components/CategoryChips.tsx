import Link from 'next/link';

import { cn } from '@/lib/utils';

import { blogHref } from '../blog-links';
import { BLOG_HERO } from '../content';

import type { PostList } from '../schemas';

type CategoryChipsProps = {
  counts: PostList['categoryCounts'];
  /** The topic being shown; none for "All posts". */
  current?: string | undefined;
  className?: string;
};

const CHIP =
  'inline-flex h-10 shrink-0 press items-center gap-2 rounded-full border px-4 text-body font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

/**
 * BL4·01's topics with their post counts. Links, as each one is a page of the journal; on phones
 * the row scrolls sideways instead of wrapping.
 */
export function CategoryChips({ counts, current, className }: CategoryChipsProps) {
  const total = counts.reduce((sum, { count }) => sum + count, 0);
  const chips = [
    { label: BLOG_HERO.allPosts, count: total, href: blogHref(), isCurrent: !current },
    ...counts.map(({ name, count }) => ({
      label: name,
      count,
      href: blogHref({ category: name }),
      isCurrent: current === name,
    })),
  ];

  return (
    <nav aria-label={BLOG_HERO.categoriesLabel} className={className}>
      <ul className="-mx-6 scrollbar-none flex gap-2 overflow-x-auto px-6 py-1 md:mx-0 md:flex-wrap md:justify-center md:px-0">
        {chips.map((chip) => (
          <li key={chip.label} className="shrink-0">
            <Link
              href={chip.href}
              aria-current={chip.isCurrent ? 'page' : undefined}
              className={cn(
                CHIP,
                chip.isCurrent
                  ? 'border-inverse bg-inverse text-on-brand'
                  : 'border-border bg-background text-foreground hover:bg-action-hover',
              )}
            >
              {chip.label}
              <span
                className={cn(
                  'text-caption',
                  chip.isCurrent ? 'text-on-brand-muted' : 'text-muted',
                )}
              >
                {chip.count}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
