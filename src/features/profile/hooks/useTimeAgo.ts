'use client';

import { useSyncExternalStore } from 'react';

import { formatTimeAgo } from '../time-ago';

function subscribe() {
  // Read once per render; the text catches up the next time the page renders.
  return () => {};
}

function getServerSnapshot() {
  return undefined;
}

/**
 * "3 months ago" for an ISO time, from the browser's clock. Undefined on the server and during
 * hydration, so the two renders always match.
 */
export function useTimeAgo(isoTime: string | null) {
  return useSyncExternalStore(
    subscribe,
    () => (isoTime ? formatTimeAgo(new Date(isoTime), new Date()) : undefined),
    getServerSnapshot,
  );
}
