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

/** Fractional heights: above 1920px the root font scales, and whole-pixel sums fall short. */
const heightOf = (element: Element | null | undefined) =>
  element?.getBoundingClientRect().height ?? 0;

/** The answer's own box keeps its full height while the inner box clips it shut. */
function answerHeight(item: Element) {
  const inner = item.querySelector<HTMLElement>(`[${PARTS.inner}]`);
  const answer = inner?.firstElementChild;
  return answer ? heightOf(answer) : (inner?.scrollHeight ?? 0);
}

function measureReservedHeight(list: HTMLElement) {
  const items = list.querySelectorAll<HTMLElement>(`[${PARTS.item}]`);
  let closedHeight = 0;
  let tallestAnswer = 0;

  items.forEach((item) => {
    // The item without its panel: the question row, padding and borders.
    closedHeight += heightOf(item) - heightOf(item.querySelector(`[${PARTS.panel}]`));
    tallestAnswer = Math.max(tallestAnswer, answerHeight(item));
  });

  const gap = Number.parseFloat(getComputedStyle(list).rowGap) || 0;
  return Math.ceil(closedHeight + gap * Math.max(0, items.length - 1) + tallestAnswer);
}

/**
 * How tall `container` would be with the tallest answer inside it open, for a layout that keeps
 * room around a one-at-a-time accordion (the coaching modules): its height now, less the panels
 * open now (even mid-animation), plus that answer.
 */
export function heightWithTallestOpen(container: Element) {
  let openPanels = 0;
  let tallestAnswer = 0;
  container.querySelectorAll(`[${PARTS.item}]`).forEach((item) => {
    openPanels += heightOf(item.querySelector(`[${PARTS.panel}]`));
    tallestAnswer = Math.max(tallestAnswer, answerHeight(item));
  });
  return heightOf(container) - openPanels + tallestAnswer;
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
