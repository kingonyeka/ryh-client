import Link from 'next/link';

import { cn } from '@/lib/utils';

import { blogHref } from '../blog-links';
import { ARTICLE } from '../content';

/** BL4·02's tags under the article. Each opens the journal's posts with that tag. */
export function TagList({ tags, className }: { tags: readonly string[]; className?: string }) {
  if (tags.length === 0) return null;

  return (
    <ul aria-label={ARTICLE.tagsLabel} className={cn('flex flex-wrap gap-2', className)}>
      {tags.map((tag) => (
        <li key={tag}>
          <Link
            href={blogHref({ tag })}
            className="flex h-8 items-center rounded-sm bg-surface px-2 text-caption text-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            {tag}
          </Link>
        </li>
      ))}
    </ul>
  );
}
