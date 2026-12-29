'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

/** The auth layout beside its panel (Tailwind's `lg`); below it the page scrolls as usual. */
const FIT_QUERY = '(min-width: 75rem)';
/** Smaller than this is hard to read, so a very short window scrolls instead. */
const MIN_ZOOM = 0.65;

type FitColumnProps = {
  children: ReactNode;
  className?: string;
};

/**
 * A full-height column that never scrolls on desktop: when its content outgrows it (an error
 * message, an extra button), the content shrinks just enough to fit.
 */
export function FitColumn({ children, className }: FitColumnProps) {
  const columnRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const column = columnRef.current;
    const content = contentRef.current;
    if (!column || !content || typeof ResizeObserver === 'undefined') return;

    function fit() {
      if (!column || !content) return;
      // Measured at full size; nothing is painted before the new zoom is set.
      content.style.zoom = '';
      if (!window.matchMedia(FIT_QUERY).matches) return;
      const overflow = column.scrollHeight - column.clientHeight;
      if (overflow <= 0) return;
      const height = content.getBoundingClientRect().height;
      // Rounded down, so a part of a pixel can't bring the scroll bar back.
      const zoom = Math.floor(((height - overflow) / height) * 1000 - 1) / 1000;
      content.style.zoom = String(Math.max(MIN_ZOOM, zoom));
    }

    const observer = new ResizeObserver(fit);
    observer.observe(column);
    // The parts, not the wrapper: they grow when a message appears.
    for (const part of content.children) observer.observe(part);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={columnRef} className={cn('flex flex-col', className)}>
      <div ref={contentRef} className="flex flex-1 flex-col">
        {children}
      </div>
    </div>
  );
}
