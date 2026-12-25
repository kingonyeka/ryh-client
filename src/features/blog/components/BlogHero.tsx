import { cn } from '@/lib/utils';

import { BLOG_HERO } from '../content';

import { BlogSearch } from './BlogSearch';

/** BL4·01's opening: eyebrow, the promise, and the search box. Centred. */
export function BlogHero({ query, className }: { query?: string | undefined; className?: string }) {
  return (
    <div className={cn('flex flex-col items-center text-center', className)}>
      <p className="text-overline text-primary uppercase">{BLOG_HERO.eyebrow}</p>
      <h1 className="mt-5 max-w-220 text-h1 text-foreground md:text-display lg:text-display-d4">
        {BLOG_HERO.title}
      </h1>
      <p className="mt-6 max-w-160 text-body-lg text-muted">{BLOG_HERO.intro}</p>
      <BlogSearch query={query} className="mt-5 max-w-140" />
    </div>
  );
}
