'use client';

import { useArticleScroll } from '../hooks/useArticleScroll';

const NO_SECTIONS: readonly string[] = [];

/**
 * BL4·02's orange bar under the header, filling as the article is read. Decorative: "On this
 * page" says the same in words.
 */
export function ReadingProgress({ bodyId }: { bodyId: string }) {
  const { progress } = useArticleScroll(bodyId, NO_SECTIONS);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-18 z-40 h-1">
      <div className="h-full origin-left bg-primary" style={{ transform: `scaleX(${progress})` }} />
    </div>
  );
}
