import Link from 'next/link';

import { Avatar } from '@/components/ui/Avatar';

import { blogHref } from '../blog-links';
import { ARTICLE } from '../content';
import { coverSrc } from '../cover-image';

import type { Post } from '../schemas';

import { postDate } from './PostMeta';

const LINK =
  'rounded-sm text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

/** BL4·02's opening: Blog / topic, the title, the subtitle and who wrote (or reviewed) it. */
export function ArticleHeader({ post }: { post: Post }) {
  const byline = post.author?.displayName ?? post.authorName;
  const dated = post.reviewedAt
    ? `${ARTICLE.reviewed} ${postDate(post.reviewedAt)}`
    : postDate(post.publishedAt);

  return (
    <header className="flex flex-col items-center text-center">
      <nav aria-label={ARTICLE.breadcrumbLabel}>
        <ol className="flex items-center gap-2 text-caption text-muted">
          <li>
            <Link href={blogHref()} className={LINK}>
              {ARTICLE.blog}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href={blogHref({ category: post.category })} className={LINK}>
              {post.category}
            </Link>
          </li>
        </ol>
      </nav>
      <h1 className="mt-5 max-w-240 text-h2 text-foreground md:text-display lg:text-display-xl">
        {post.title}
      </h1>
      {post.subtitle && <p className="mt-5 max-w-180 text-body-lg text-muted">{post.subtitle}</p>}
      <div className="mt-5 flex items-center gap-3 text-left">
        {byline && (
          <Avatar
            fullName={byline}
            src={coverSrc(post.author?.avatarUrl)}
            sizes="40px"
            className="size-10"
          />
        )}
        <div>
          {byline && <p className="text-body-compact font-semibold text-foreground">{byline}</p>}
          <p className="text-caption text-muted">
            <time dateTime={post.reviewedAt ?? post.publishedAt}>{dated}</time> ·{' '}
            {ARTICLE.minRead(post.readMinutes)}
          </p>
        </div>
      </div>
    </header>
  );
}
