'use client';

import { useSyncExternalStore } from 'react';

const ONE_SECOND_MS = 1000;

function subscribe(onTick: () => void) {
  const timer = setInterval(onTick, ONE_SECOND_MS);
  return () => clearInterval(timer);
}

// Whole seconds, so the snapshot only changes once a second.
const getSnapshot = () => Math.floor(Date.now() / ONE_SECOND_MS);
const getServerSnapshot = () => undefined;

/**
 * Seconds left on a hold that ends at `expiresAt`, ticking each second. `isExpired` once it's run
 * out; both wait for the browser (undefined clock on the server).
 */
export function useHoldSeconds(expiresAt: string | undefined) {
  const nowSeconds = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  if (!expiresAt || nowSeconds === undefined) return { secondsLeft: 0, isExpired: false };
  const ends = Date.parse(expiresAt) / ONE_SECOND_MS;
  const secondsLeft = Number.isNaN(ends) ? 0 : Math.max(0, Math.ceil(ends - nowSeconds));
  return { secondsLeft, isExpired: secondsLeft === 0 };
}
