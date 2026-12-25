import { formatDate } from '@/lib/dates';
import { cn } from '@/lib/utils';

import { ARTICLE } from '../content';

import type { PostSummary } from '../schemas';

/** Dates are shown as the API stores them (UTC), so the server and the browser agree. */
export const BLOG_TIME_ZONE = 'UTC';

export const postDate = (iso: string) => formatDate(iso, BLOG_TIME_ZONE);

/** "Blood sugar • 7 min read" (BL4·01 cards). */
export function TopicLine({ post, className }: { post: PostSummary; className?: string }) {
  return (
    <p className={cn('flex flex-wrap items-center gap-x-2 text-caption', className)}>
      <span className="font-semibold text-primary">{post.category}</span>
      <span aria-hidden="true" className="text-muted">
        •
      </span>
      <span className="text-muted">{ARTICLE.minRead(post.readMinutes)}</span>
    </p>
  );
}

/** "Dr. Dieter Wefuan · 10 Dec 2026" */
export function BylineLine({ post, className }: { post: PostSummary; className?: string }) {
  return (
    <p className={cn('text-caption text-muted', className)}>
      {post.authorName && <>{post.authorName} · </>}
      <time dateTime={post.publishedAt}>{postDate(post.publishedAt)}</time>
    </p>
  );
}
