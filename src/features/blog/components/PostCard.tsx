import Link from 'next/link';

import { cn } from '@/lib/utils';

import { postHref } from '../blog-links';

import type { PostSummary } from '../schemas';

import { PostCover } from './PostCover';
import { BylineLine, TopicLine } from './PostMeta';

/** Image slots on the index: three columns from desktop, two on tablets, one on phones. */
export const CARD_SIZES = '(min-width: 75rem) 30vw, (min-width: 48rem) 50vw, 100vw';

type PostCardProps = {
  post: PostSummary;
  /** The heading level in the page's outline. */
  headingLevel?: 2 | 3;
  className?: string;
};

/** A post in "Latest articles" (BL4·01): cover, topic and read time, title, byline. One link. */
export function PostCard({ post, headingLevel = 3, className }: PostCardProps) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3';

  return (
    <article className={cn('group relative flex flex-col', className)}>
      <PostCover
        url={post.coverImageUrl}
        category={post.category}
        sizes={CARD_SIZES}
        className="aspect-27/20"
      />
      <TopicLine post={post} className="mt-5" />
      <Heading className="mt-3 text-subheading font-semibold text-foreground">
        <Link
          href={postHref(post.slug)}
          className="rounded-sm group-hover:text-action-text group-hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          {/* The whole card is the link's target. */}
          <span aria-hidden="true" className="absolute inset-0" />
          {post.title}
        </Link>
      </Heading>
      <BylineLine post={post} className="mt-3" />
    </article>
  );
}
