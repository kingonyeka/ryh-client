'use client';

import { cn } from '@/lib/utils';

import { ARTICLE } from '../content';
import { useArticleScroll } from '../hooks/useArticleScroll';

import type { OutlineSection } from '../article-outline';

const PERCENT = 100;

type ArticleOutlineProps = {
  sections: readonly OutlineSection[];
  /** The article's element, measured for "35% read". */
  bodyId: string;
  readMinutes: number;
  className?: string;
};

/**
 * BL4·02's "On this page": the sections, with the one being read marked, and how much is left.
 * Links jump to the section (smoothly, unless reduced motion is on: globals.css).
 */
export function ArticleOutline({ sections, bodyId, readMinutes, className }: ArticleOutlineProps) {
  const ids = sections.map((section) => section.id);
  const { progress, activeId } = useArticleScroll(bodyId, ids);
  const percent = Math.round(progress * PERCENT);
  const minutesLeft = Math.ceil(readMinutes * (1 - progress));

  return (
    <nav aria-labelledby="article-outline" className={className}>
      <h2 id="article-outline" className="text-eyebrow text-foreground uppercase">
        {ARTICLE.onThisPage}
      </h2>
      <ul className="mt-3">
        {sections.map((section) => {
          const isActive = section.id === activeId;
          return (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                aria-current={isActive ? 'location' : undefined}
                className={cn(
                  'block border-l-2 py-2 pl-3 text-body-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
                  isActive
                    ? 'border-primary font-semibold text-foreground'
                    : 'border-border text-muted hover:text-foreground',
                )}
              >
                {section.text}
              </a>
            </li>
          );
        })}
      </ul>
      <p className="mt-6 text-eyebrow font-normal text-muted">
        {ARTICLE.progress(percent, minutesLeft)}
      </p>
    </nav>
  );
}
