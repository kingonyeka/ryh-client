'use client';

import { useSyncExternalStore } from 'react';

import { NEXT_PARAM, safeNextPath } from '@/lib/next-path';

const subscribe = () => () => {};
const readSearch = () => window.location.search;
// The server has no query to read; the browser fills it in after hydration.
const readServerSearch = () => '';

/**
 * The safe `?next=` of the current page, or null. Read from the address bar rather than
 * `useSearchParams`, so static auth pages don't need a Suspense boundary.
 */
export function useNextPath() {
  const search = useSyncExternalStore(subscribe, readSearch, readServerSearch);
  return safeNextPath(new URLSearchParams(search).get(NEXT_PARAM));
}
