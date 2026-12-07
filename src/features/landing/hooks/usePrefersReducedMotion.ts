'use client';

import { useSyncExternalStore } from 'react';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function reducedMotionQuery() {
  return window.matchMedia?.(REDUCED_MOTION_QUERY);
}

function subscribe(onChange: () => void) {
  const query = reducedMotionQuery();
  query?.addEventListener?.('change', onChange);
  return () => query?.removeEventListener?.('change', onChange);
}

const getSnapshot = () => reducedMotionQuery()?.matches ?? false;
// The server can't know, so it renders as if motion were reduced: nothing moves or hides before
// the browser has checked.
const getServerSnapshot = () => true;

/** Whether the visitor asked for reduced motion (true on the server and before hydration). */
export function usePrefersReducedMotion() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
