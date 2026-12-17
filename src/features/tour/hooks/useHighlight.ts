'use client';

import { useEffect, useState } from 'react';

import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

import type { Box } from '../place-card';
import { findTarget, type TourTarget } from '../targets';

/** Below the sticky header, with room for the ring. */
const TOP_ROOM = 96;

/** The header and the tab bar stay put, so there's nothing to scroll to. */
const isFixed = (element: HTMLElement) => Boolean(element.closest('header, nav'));

/**
 * Finds a step's element, scrolls it into view and follows it: the page can still move, load or
 * change size behind the tour. Undefined while there's nothing to light up.
 */
export function useHighlight(targets: readonly TourTarget[]) {
  const [box, setBox] = useState<Box>();
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    let scrolledTo: HTMLElement | undefined;

    function measure() {
      const element = findTarget(targets);
      if (!element) {
        setBox(undefined);
        return;
      }
      const { top, left, width, height } = element.getBoundingClientRect();
      setBox((last) =>
        last?.top === top && last.left === left && last.width === width && last.height === height
          ? last
          : { top, left, width, height },
      );
      if (scrolledTo === element || isFixed(element)) return;
      scrolledTo = element;
      window.scrollBy({
        top: top - TOP_ROOM,
        behavior: prefersReducedMotion ? 'instant' : 'smooth',
      });
    }

    measure();
    window.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
    // Cards that load late, and everything they push down.
    const observer =
      typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure);
    observer?.observe(document.body);
    return () => {
      window.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
      observer?.disconnect();
    };
  }, [targets, prefersReducedMotion]);

  return box;
}
