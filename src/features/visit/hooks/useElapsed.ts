'use client';

import { useSyncExternalStore } from 'react';

const ONE_SECOND_MS = 1000;

function subscribe(onTick: () => void) {
  const timer = setInterval(onTick, ONE_SECOND_MS);
  return () => clearInterval(timer);
}

const getSecond = () => Math.floor(Date.now() / ONE_SECOND_MS);
const getServerSecond = () => undefined;

/** Whole seconds since a time (ms), counting up; 0 without one. */
export function useElapsed(since: number | undefined) {
  const now = useSyncExternalStore(subscribe, getSecond, getServerSecond);
  if (since === undefined || now === undefined) return 0;
  return Math.max(0, now - Math.floor(since / ONE_SECOND_MS));
}
