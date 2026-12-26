'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

import { heightWithTallestOpen } from '@/hooks/useAccordion';
import { cn } from '@/lib/utils';

/** Carries the measured height to the `lg:` class, so only the three-column layout keeps it. */
const RESERVED_HEIGHT_VAR = '--modules-reserved-height';

type ModulesGridProps = { children: ReactNode; className?: string };

/**
 * The phase cards' grid. On desktop it keeps room for the tallest card with its longest week
 * open, so a card grows into the navy below it and the section never changes height (user).
 * Phones and tablets stack the cards, and there the section grows as a week opens.
 */
export function ModulesGrid({ children, className }: ModulesGridProps) {
  const gridRef = useRef<HTMLUListElement>(null);
  const [reservedHeight, setReservedHeight] = useState(0);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || typeof ResizeObserver === 'undefined') return;

    const cards = [...grid.children];
    const observer = new ResizeObserver(() =>
      setReservedHeight(Math.ceil(Math.max(0, ...cards.map(heightWithTallestOpen)))),
    );
    observer.observe(grid);
    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, []);

  const style =
    reservedHeight > 0
      ? ({ [RESERVED_HEIGHT_VAR]: `${reservedHeight}px` } as CSSProperties)
      : undefined;

  return (
    <ul
      ref={gridRef}
      style={style}
      className={cn('grid items-start gap-6 lg:min-h-(--modules-reserved-height)', className)}
    >
      {children}
    </ul>
  );
}
