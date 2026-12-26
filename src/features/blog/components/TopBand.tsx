import Link from 'next/link';

import { Avatar } from '@/components/ui/Avatar';

import { postHref } from '../blog-links';
import { coverSrc } from '../cover-image';
import { BLOG_INDEX } from '../content';

import type { PostSummary } from '../schemas';
import type { TopBand as Band } from '../top-band';

import { PostCover } from './PostCover';
import { TopicLine, postDate } from './PostMeta';

const LINK =
  'rounded-sm group-hover:text-action-text group-hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

/** The link covering a whole card, so the image and text are one target. */
function CardLink({ post }: { post: PostSummary }) {
  return (
    <Link href={postHref(post.slug)} className={LINK}>
      <span aria-hidden="true" className="absolute inset-0" />
      {post.title}
    </Link>
  );
}

function FeaturedPost({ post }: { post: PostSummary }) {
  return (
    <article className="group relative flex flex-col">
      <div className="relative">
        <PostCover
          url={post.coverImageUrl}
          category={post.category}
          sizes="(min-width: 75rem) 58vw, 100vw"
          className="aspect-video"
          isPriority
        />
        <span className="absolute top-5 left-5 flex h-7 items-center rounded-full bg-background px-3 text-eyebrow text-foreground uppercase">
          {BLOG_INDEX.featuredLabel}
        </span>
      </div>
      <TopicLine post={post} className="mt-5" />
      <h3 className="mt-3 text-h2 font-semibold text-foreground lg:text-h1">
        <CardLink post={post} />
      </h3>
      {post.subtitle && <p className="mt-3 max-w-190 text-body-md text-muted">{post.subtitle}</p>}
      <div className="mt-4 flex items-center gap-2 text-caption">
        {post.author && (
          <Avatar fullName={post.author.displayName} src={coverSrc(post.author.avatarUrl)} />
        )}
        {post.authorName && (
          <span className="text-body-sm font-semibold text-foreground">{post.authorName}</span>
        )}
        <time dateTime={post.publishedAt} className="text-muted">
          {post.authorName && '· '}
          {postDate(post.publishedAt)}
        </time>
      </div>
    </article>
  );
}

function SidePost({ post }: { post: PostSummary }) {
  return (
    <article className="group relative flex flex-col">
      <PostCover
        url={post.coverImageUrl}
        category={post.category}
        sizes="(min-width: 75rem) 30vw, (min-width: 48rem) 50vw, 100vw"
        className="aspect-video"
      />
      <TopicLine post={post} className="mt-5" />
      <h3 className="mt-3 text-subheading font-semibold text-foreground">
        <CardLink post={post} />
      </h3>
    </article>
  );
}

/**
 * BL4·01's top band: the featured post large, with two beside it on desktop (below it, side by
 * side, on tablets; stacked on phones).
 */
export function TopBand({ band, className }: { band: Band; className?: string }) {
  return (
    <section aria-labelledby="blog-featured" className={className}>
      <h2 id="blog-featured" className="sr-only">
        {BLOG_INDEX.featuredLabel}
      </h2>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,26.5rem)] lg:gap-6">
        <FeaturedPost post={band.featured} />
        {band.side.length > 0 && (
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-1 lg:content-start lg:gap-6">
            {band.side.map((post) => (
              <SidePost key={post.slug} post={post} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
