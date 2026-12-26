import { Avatar } from '@/components/ui/Avatar';
import { cn } from '@/lib/utils';

import { ARTICLE } from '../content';
import { coverSrc } from '../cover-image';

import type { PostAuthor } from '../schemas';

/** BL4·02's "Written by …" with the author's bio. Plain text: there's no author page yet (user). */
export function AuthorCard({ author, className }: { author: PostAuthor; className?: string }) {
  return (
    <section
      aria-label={ARTICLE.writtenBy(author.displayName)}
      className={cn('flex items-start gap-4 rounded-sm border border-border p-5', className)}
    >
      <Avatar
        fullName={author.displayName}
        src={coverSrc(author.avatarUrl)}
        sizes="56px"
        className="size-14 text-h3"
      />
      <div>
        <p className="text-body-lg font-medium text-foreground">
          {ARTICLE.writtenBy(author.displayName)}
        </p>
        {(author.bio ?? author.title) && (
          <p className="mt-1 text-caption text-muted">{author.bio ?? author.title}</p>
        )}
      </div>
    </section>
  );
}
