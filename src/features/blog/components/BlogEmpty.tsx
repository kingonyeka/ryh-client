import { ButtonLink } from '@/components/ui/ButtonLink';

import { blogHref } from '../blog-links';
import { BLOG_INDEX } from '../content';

/** No posts at all, or none for the search or topic (not drawn). */
export function BlogEmpty({ isFiltered }: { isFiltered: boolean }) {
  const copy = isFiltered ? BLOG_INDEX.noMatch : BLOG_INDEX.empty;

  return (
    <div className="rounded-md border border-border bg-background px-6 py-12 text-center">
      <p role="status" className="text-subheading font-semibold text-foreground">
        {copy.title}
      </p>
      <p className="mt-2 text-body-md text-muted">{copy.text}</p>
      {isFiltered && (
        <ButtonLink href={blogHref()} variant="secondary" size="md" className="mt-6 px-6">
          {BLOG_INDEX.noMatch.clear}
        </ButtonLink>
      )}
    </div>
  );
}
