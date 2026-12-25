import { MARKETING_ROUTES } from '@/features/landing';

import type { PostFilters } from './api';

export const BLOG_PATH = MARKETING_ROUTES.blog;

/** A post's page: "/blog/how-to-read-your-a1c-result". */
export const postHref = (slug: string) => `${BLOG_PATH}/${encodeURIComponent(slug)}`;

/** The index with filters, e.g. "/blog?category=Food&page=2" (page 1 and empty filters left out). */
export function blogHref({ category, tag, q, page }: PostFilters = {}) {
  const query = new URLSearchParams();
  if (category) query.set('category', category);
  if (tag) query.set('tag', tag);
  if (q) query.set('q', q);
  if (page && page > 1) query.set('page', String(page));
  const search = query.toString();
  return search ? `${BLOG_PATH}?${search}` : BLOG_PATH;
}

type SearchParams = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value)?.trim() || undefined;

/** The API's limits (ryh-api blog.routes.ts publicList), so a long address can't break the page. */
const MAX_LENGTH = { category: 60, tag: 40, q: 100 } as const;

/** The index's filters from its address. A page that isn't a whole number ≥ 1 is page 1. */
export function filtersFrom(
  params: SearchParams,
): Required<Pick<PostFilters, 'page'>> & PostFilters {
  const page = Number(first(params.page));
  return {
    category: first(params.category)?.slice(0, MAX_LENGTH.category),
    tag: first(params.tag)?.slice(0, MAX_LENGTH.tag),
    q: first(params.q)?.slice(0, MAX_LENGTH.q),
    page: Number.isInteger(page) && page >= 1 ? page : 1,
  };
}

export const hasFilters = ({ category, tag, q }: PostFilters) => Boolean(category || tag || q);

/** A gap in the page numbers ("1 2 3 … 12 13 14"). */
export const PAGE_GAP = 'gap';
const EDGE_PAGES = 3;

/**
 * The page numbers to show: all of them when there are few, else the first and last three and
 * the current page with its neighbours, with gaps between (BL4·01).
 */
export function pageWindow(page: number, pageCount: number): (number | typeof PAGE_GAP)[] {
  const shown = new Set<number>();
  for (let n = 1; n <= pageCount; n += 1) {
    if (n <= EDGE_PAGES || n > pageCount - EDGE_PAGES || Math.abs(n - page) <= 1) shown.add(n);
  }
  const result: (number | typeof PAGE_GAP)[] = [];
  let previous = 0;
  for (const n of [...shown].sort((a, b) => a - b)) {
    if (n - previous > 1) result.push(PAGE_GAP);
    result.push(n);
    previous = n;
  }
  return result;
}
