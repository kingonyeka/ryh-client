'use client';

import { useCallback, useEffect, useId, useRef, useState, type CSSProperties } from 'react';

/** `single`: opening one item closes the others. `multiple`: items open and close on their own. */
export type AccordionMode = 'single' | 'multiple';

type UseAccordionOptions = {
  mode?: AccordionMode;
  /** Items open on first render (only the first of them in `single` mode). */
  defaultOpenIds?: readonly string[];
  /**
   * Keep the list as tall as it is with its longest answer open, so opening and closing items
   * never moves what comes after it (user: FAQ and "My story").
   */
  isHeightReserved?: boolean;
};

/**
 * Markers the list's markup carries so the reserved height can be measured: each item, its
 * animated panel (`AccordionPanel`), and the panel's clipped inner box, whose `scrollHeight` is
 * the full answer.
 */
const PARTS = {
  item: 'data-accordion-item',
  panel: 'data-accordion-panel',
  inner: 'data-accordion-inner',
} as const;

function measureReservedHeight(list: HTMLElement) {
  const items = list.querySelectorAll<HTMLElement>(`[${PARTS.item}]`);
  let closedHeight = 0;
  let tallestAnswer = 0;

  items.forEach((item) => {
    const panel = item.querySelector<HTMLElement>(`[${PARTS.panel}]`);
    const inner = item.querySelector<HTMLElement>(`[${PARTS.inner}]`);
    // The item without its panel: the question row, padding and borders.
    closedHeight += item.offsetHeight - (panel?.offsetHeight ?? 0);
    tallestAnswer = Math.max(tallestAnswer, inner?.scrollHeight ?? 0);
  });

  const gap = Number.parseFloat(getComputedStyle(list).rowGap) || 0;
  return Math.ceil(closedHeight + gap * Math.max(0, items.length - 1) + tallestAnswer);
}

/**
 * State and ids for a WAI-ARIA accordion, shared by the `Accordion` component and lists that draw
 * their own items (the About timeline). With `isHeightReserved`, `listStyle` gives the list a
 * minimum height measured in the browser (and again whenever its size changes).
 */
export function useAccordion<T extends HTMLElement>({
  mode = 'multiple',
  defaultOpenIds = [],
  isHeightReserved = false,
}: UseAccordionOptions = {}) {
  const [openIds, setOpenIds] = useState<ReadonlySet<string>>(
    () => new Set(mode === 'single' ? defaultOpenIds.slice(0, 1) : defaultOpenIds),
  );
  const [reservedHeight, setReservedHeight] = useState(0);
  const listRef = useRef<T>(null);
  const baseId = useId();

  const toggle = useCallback(
    (id: string) => {
      setOpenIds((current) => {
        if (current.has(id)) {
          const next = new Set(current);
          next.delete(id);
          return next;
        }
        return mode === 'single' ? new Set([id]) : new Set(current).add(id);
      });
    },
    [mode],
  );

  useEffect(() => {
    const list = listRef.current;
    if (!isHeightReserved || !list || typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(() => setReservedHeight(measureReservedHeight(list)));
    observer.observe(list);
    return () => observer.disconnect();
  }, [isHeightReserved]);

  const listStyle: CSSProperties | undefined =
    isHeightReserved && reservedHeight > 0 ? { minHeight: `${reservedHeight}px` } : undefined;

  return {
    listRef,
    listStyle,
    isOpen: (id: string) => openIds.has(id),
    toggle,
    buttonId: (id: string) => `${baseId}-${id}-button`,
    panelId: (id: string) => `${baseId}-${id}-panel`,
  };
}
