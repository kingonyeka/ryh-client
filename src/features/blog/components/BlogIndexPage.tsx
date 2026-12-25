import { POSTS_PER_PAGE, type PostFilters } from '../api';
import { hasFilters } from '../blog-links';
import { BLOG_INDEX } from '../content';
import { pickTopBand, withoutTopBand } from '../top-band';

import type { PostList } from '../schemas';

import { BlogEmpty } from './BlogEmpty';
import { BlogHero } from './BlogHero';
import { BlogPagination } from './BlogPagination';
import { CategoryChips } from './CategoryChips';
import { PostCard } from './PostCard';
import { TopBand } from './TopBand';

type BlogIndexPageProps = {
  list: PostList;
  filters: PostFilters & { page: number };
};

/** What the grid's heading says: the latest posts, or what the visitor searched or picked. */
function gridTitle({ category, tag, q }: PostFilters) {
  if (q) return `Results ${BLOG_INDEX.searchedFor(q)}`;
  if (tag) return `Posts ${BLOG_INDEX.taggedWith(tag)}`;
  return category ?? BLOG_INDEX.latestTitle;
}

/**
 * BL4·01, the journal: the hero with search and topics, the top band (first page, no filters),
 * then the latest posts with page numbers. The Sunday read card, the consultation band and the
 * partner ads come in slice 2 (references/blog/plan.md).
 */
export function BlogIndexPage({ list, filters }: BlogIndexPageProps) {
  const isFiltered = hasFilters(filters);
  const band = !isFiltered && filters.page === 1 ? pickTopBand(list) : null;
  const posts = withoutTopBand(list.posts, band);
  const pageCount = Math.ceil(list.total / POSTS_PER_PAGE);
  // With three posts or fewer, the top band shows them all.
  const hasGrid = posts.length > 0 || !band;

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
            <ul className="mt-10 grid gap-x-8 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <li key={post.slug}>
                  <PostCard post={post} />
                </li>
              ))}
            </ul>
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
