import { ButtonLink } from '@/components/ui/ButtonLink';

import { blogHref } from '../blog-links';
import { ARTICLE } from '../content';

/** A post that doesn't exist or isn't published (not drawn). */
export function ArticleNotFound() {
  return (
    <main className="flex flex-1 items-center justify-center bg-surface px-6 py-24 md:px-10 lg:px-page">
      <div className="max-w-120 text-center">
        <h1 className="text-h2 text-foreground">{ARTICLE.notFound.title}</h1>
        <p className="mt-3 text-body-md text-muted">{ARTICLE.notFound.text}</p>
        <ButtonLink href={blogHref()} size="md" className="mt-8 px-6">
          {ARTICLE.notFound.back}
        </ButtonLink>
      </div>
    </main>
  );
}
