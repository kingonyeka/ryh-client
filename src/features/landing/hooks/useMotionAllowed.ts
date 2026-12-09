'use client';

import { useSyncExternalStore } from 'react';

import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

// Only browsers that can tell when things come into view get scroll motion; the server renders none.
const subscribeToNothing = () => () => undefined;
const canObserve = () => typeof IntersectionObserver !== 'undefined';
const cannotObserveOnServer = () => false;

/**
 * Whether scroll-driven motion may run: in the browser (after hydration), where blocks can be
 * watched coming into view, and only when the visitor hasn't asked for reduced motion.
 */
export function useMotionAllowed() {
  const isReducedMotion = usePrefersReducedMotion();
  const canAnimate = useSyncExternalStore(subscribeToNothing, canObserve, cannotObserveOnServer);
  return canAnimate && !isReducedMotion;
}
