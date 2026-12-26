import { POSTS_PER_PAGE, type PostFilters } from '../api';
import { cn } from '@/lib/utils';

import { hasFilters } from '../blog-links';
import { BLOG_INDEX } from '../content';
import { layOutGrid, type GridCell } from '../grid-cells';
import { pickTopBand, withoutTopBand } from '../top-band';

import type { Ad, PostList } from '../schemas';

import { AdCard } from './AdCard';
import { BlogEmpty } from './BlogEmpty';
import { BlogHero } from './BlogHero';
import { BlogPagination } from './BlogPagination';
import { CategoryChips } from './CategoryChips';
import { ConsultationBand } from './ConsultationBand';
import { PostCard } from './PostCard';
import { SundayReadCard } from './SundayReadCard';
import { TopBand } from './TopBand';

type BlogIndexPageProps = {
  list: PostList;
  filters: PostFilters & { page: number };
  /** A partner's booked grid spot ("Paid partner"), if any. */
  ad?: Ad | undefined;
};

const GRID_CLASSES = 'grid grid-cols-1 gap-x-8 gap-y-10 md:grid-cols-2 lg:grid-cols-3';

function cellKey(cell: GridCell) {
  return cell.kind === 'post'
    ? cell.post.slug
    : cell.kind === 'ad'
      ? `ad-${cell.ad.id}`
      : cell.kind;
}

function Cell({ cell }: { cell: GridCell }) {
  switch (cell.kind) {
    case 'post':
      return <PostCard post={cell.post} />;
    case 'sunday':
      return <SundayReadCard />;
    case 'ad':
      return <AdCard ad={cell.ad} layout="grid" />;
  }
}

function GridCells({ cells, className }: { cells: readonly GridCell[]; className?: string }) {
  if (cells.length === 0) return null;
  return (
    <ul className={cn(GRID_CLASSES, className)}>
      {cells.map((cell) => (
        <li key={cellKey(cell)}>
          <Cell cell={cell} />
        </li>
      ))}
    </ul>
  );
}

/** What the grid's heading says: the latest posts, or what the visitor searched or picked. */
function gridTitle({ category, tag, q }: PostFilters) {
  if (q) return `Results ${BLOG_INDEX.searchedFor(q)}`;
  if (tag) return `Posts ${BLOG_INDEX.taggedWith(tag)}`;
  return category ?? BLOG_INDEX.latestTitle;
}

/**
 * BL4·01, the journal: the hero with search and topics, the top band (first page, no filters),
 * then the latest posts with the Sunday read card, the consultation band and a partner's ad
 * among them, and page numbers.
 */
export function BlogIndexPage({ list, filters, ad }: BlogIndexPageProps) {
  const isFiltered = hasFilters(filters);
  const band = !isFiltered && filters.page === 1 ? pickTopBand(list) : null;
  const posts = withoutTopBand(list.posts, band);
  const pageCount = Math.ceil(list.total / POSTS_PER_PAGE);
  // With three posts or fewer, the top band shows them all.
  const hasGrid = posts.length > 0 || !band;
  const grid = layOutGrid(posts, ad);

  return (
    <main className="flex-1">
      <div className="bg-surface px-6 pt-12 pb-16 md:px-10 lg:px-page lg:pt-20 lg:pb-18">
        <BlogHero query={filters.q} />
        <CategoryChips counts={list.categoryCounts} current={filters.category} className="mt-8" />
        {band && <TopBand band={band} className="mt-12" />}
      </div>

      {hasGrid && (
        <section
          aria-labelledby="blog-latest"
          className="bg-background px-6 pt-12 pb-16 md:px-10 lg:px-page lg:pt-16 lg:pb-24"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
            <h2 id="blog-latest" className="text-h2 text-foreground md:text-h1">
              {gridTitle(filters)}
            </h2>
            {isFiltered && (
              <p className="text-body-md text-muted">{BLOG_INDEX.resultsTitle(list.total)}</p>
            )}
          </div>

          {posts.length > 0 ? (
            <div className="mt-10">
              <GridCells cells={grid.before} />
              <ConsultationBand className="mt-10" />
              <GridCells cells={grid.after} className="mt-10" />
            </div>
          ) : (
            <div className="mt-10">
              {/* A page past the last one reads like a search with no results. */}
              <BlogEmpty isFiltered={isFiltered || filters.page > 1} />
            </div>
          )}

          <BlogPagination
            filters={filters}
            page={filters.page}
            pageCount={pageCount}
            className="mt-16"
          />
        </section>
      )}
    </main>
  );
}
