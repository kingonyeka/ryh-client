'use client';

import { useSyncExternalStore } from 'react';

import { formatToday } from '@/lib/dates';

function subscribe() {
  // The date is read once per render; a page left open past midnight shows it on the next one.
  return () => {};
}

function getServerSnapshot() {
  return undefined;
}

/**
 * Today's date as D·00 shows it, from the browser's clock and time zone. Undefined on the
 * server and during hydration, so the two renders always match.
 */
export function useToday() {
  return useSyncExternalStore(subscribe, () => formatToday(new Date()), getServerSnapshot);
}
