'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useSyncExternalStore } from 'react';

import { isBackTarget, pageName } from '@/lib/page-names';

// The pages visited in this tab, so a Back link returns to where the member came from (newest
// fixes): a course opened from Home goes back to Home, from Learn to Learn. In memory only (a
// reload starts again, and Back falls back to the page's parent). Only paths, nothing personal.

const MAX_PAGES = 20;
let pages: string[] = [];
const listeners = new Set<() => void>();

/**
 * Adds a page. Going to the page before the current one (Back, or a Back link) steps back instead
 * of adding it, so two pages never send each other round in circles.
 */
export function recordPage(url: string) {
  const top = pages.at(-1);
  if (url === top) return;
  pages = url === pages.at(-2) ? pages.slice(0, -1) : [...pages, url].slice(-MAX_PAGES);
  listeners.forEach((listener) => listener());
}

/** For tests: forget every page. */
export function resetPageHistory() {
  pages = [];
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const previousPage = () => pages.at(-2);

/** Keeps the history; mounted once, in the app's providers. */
export function useRecordPageHistory() {
  const pathname = usePathname();
  useEffect(() => {
    // The query is part of where they were (a tab, a filter); read after the page has changed.
    recordPage(`${pathname}${window.location.search}`);
  }, [pathname]);
}

export type BackTarget = { href: string; label: string };

/**
 * Where Back goes: the page they came from, named ("Home", "Learn"), or `fallback` (the page's
 * parent) when they opened this one directly, came from a checkout step, or from somewhere unnamed.
 */
export function useBackTarget(fallback: BackTarget): BackTarget {
  const previous = useSyncExternalStore(subscribe, previousPage, () => undefined);
  if (!previous || !isBackTarget(previous)) return fallback;
  const label = pageName(previous);
  return label ? { href: previous, label } : fallback;
}
