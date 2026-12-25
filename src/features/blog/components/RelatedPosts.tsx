import Link from 'next/link';

import { blogHref, postHref } from '../blog-links';
import { ARTICLE } from '../content';

import type { PostSummary } from '../schemas';

import { PostCover } from './PostCover';

const CARD_LINK =
  'rounded-sm hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

/** BL4·02's "More on blood sugar": up to three posts in the same topic, and "See all posts". */
export function RelatedPosts({ category, posts }: { category: string; posts: PostSummary[] }) {
  if (posts.length === 0) return null;

  return (
    <section aria-labelledby="related-posts" className="bg-surface">
      <div className="mx-auto max-w-300 px-6 pt-12 pb-14 md:px-10 lg:box-content lg:px-page lg:pt-16">
        <div className="flex items-end justify-between gap-6">
          <h2 id="related-posts" className="text-h2 text-foreground md:text-h1 lg:text-display">
            {ARTICLE.moreOn(category)}
          </h2>
          <Link
            href={blogHref({ category })}
            className="shrink-0 rounded-sm text-body-compact font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            {ARTICLE.seeAll}
          </Link>
        </div>
        <ul className="mt-8 grid gap-6 md:grid-cols-3">
          {posts.map((post) => (
            <li key={post.slug}>
              <article className="relative flex h-full flex-col overflow-hidden rounded-sm bg-background">
                <PostCover
                  url={post.coverImageUrl}
                  category={post.category}
                  sizes="(min-width: 48rem) 33vw, 100vw"
                  className="aspect-48/25 rounded-none"
                />
                <div className="p-5">
                  <h3 className="text-body-lg font-medium text-foreground">
                    <Link href={postHref(post.slug)} className={CARD_LINK}>
                      <span aria-hidden="true" className="absolute inset-0" />
                      {post.title}
                    </Link>
                  </h3>
                  <p className="mt-2 text-caption text-muted">
                    {ARTICLE.minRead(post.readMinutes)}
                  </p>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
