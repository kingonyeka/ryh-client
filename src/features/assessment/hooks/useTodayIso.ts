'use client';

import { useSyncExternalStore } from 'react';

const ISO_DATE_LENGTH = 10;

function subscribe() {
  // Read once per render; a page left open past midnight catches up on the next one.
  return () => {};
}

function getSnapshot() {
  const now = new Date();
  // Local calendar date (not UTC), as the person sees it.
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, ISO_DATE_LENGTH);
}

const getServerSnapshot = () => undefined;

/** Today as YYYY-MM-DD in the browser's time zone; undefined on the server and while hydrating. */
export function useTodayIso() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
