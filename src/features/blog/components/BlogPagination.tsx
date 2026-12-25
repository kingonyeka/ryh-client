import Link from 'next/link';

import { cn } from '@/lib/utils';

import { blogHref, PAGE_GAP, pageWindow } from '../blog-links';
import { BLOG_INDEX } from '../content';

import type { PostFilters } from '../api';

type BlogPaginationProps = {
  filters: PostFilters;
  page: number;
  pageCount: number;
  className?: string;
};

const ITEM = 'flex size-10 items-center justify-center rounded-sm text-body-compact';

/**
 * BL4·01's page numbers ("1 2 3 … 12 13 14"). Links, so each page has its own address. Nothing
 * while everything fits on one page.
 */
export function BlogPagination({ filters, page, pageCount, className }: BlogPaginationProps) {
  if (pageCount <= 1) return null;

  return (
    <nav aria-label={BLOG_INDEX.pagesLabel} className={className}>
      <ul className="flex flex-wrap items-center justify-center gap-1">
        {pageWindow(page, pageCount).map((item, index) =>
          item === PAGE_GAP ? (
            <li key={`gap-${index}`} aria-hidden="true" className={cn(ITEM, 'text-muted')}>
              …
            </li>
          ) : (
            <li key={item}>
              <Link
                href={blogHref({ ...filters, page: item })}
                aria-current={item === page ? 'page' : undefined}
                aria-label={`Page ${item}`}
                className={cn(
                  ITEM,
                  'press focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
                  item === page
                    ? 'border border-primary font-semibold text-foreground'
                    : 'text-muted hover:bg-action-hover hover:text-foreground',
                )}
              >
                {item}
              </Link>
            </li>
          ),
        )}
      </ul>
    </nav>
  );
}
