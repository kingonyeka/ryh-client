import Form from 'next/form';

import { cn } from '@/lib/utils';

import { BLOG_PATH } from '../blog-links';
import { BLOG_HERO } from '../content';

/**
 * BL4·01's search box. A plain GET form to /blog?q=…, so it works before JavaScript loads; a new
 * search starts over on page 1 with every topic.
 */
export function BlogSearch({
  query,
  className,
}: {
  query?: string | undefined;
  className?: string;
}) {
  return (
    <Form
      action={BLOG_PATH}
      role="search"
      className={cn(
        'flex h-17 w-full items-center gap-3 rounded-md border border-border bg-background py-3 pr-3 pl-6',
        'focus-within:border-border-focus',
        className,
      )}
    >
      <label htmlFor="blog-search" className="sr-only">
        {BLOG_HERO.searchLabel}
      </label>
      <input
        id="blog-search"
        type="search"
        name="q"
        defaultValue={query}
        maxLength={100}
        placeholder={BLOG_HERO.searchPlaceholder}
        className="h-full min-w-0 flex-1 bg-transparent text-body-compact text-foreground placeholder:text-subtle focus:outline-none"
      />
      <button
        type="submit"
        className="flex h-10 shrink-0 press items-center rounded-full bg-inverse px-5 text-body-sm font-semibold text-on-brand hover:bg-navy-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        {BLOG_HERO.searchButton}
      </button>
    </Form>
  );
}
