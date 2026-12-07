'use client';

import { useCallback, useEffect, useRef, useState, type FocusEvent } from 'react';

import { usePrefersReducedMotion } from './usePrefersReducedMotion';

type AutoAdvanceOptions = {
  /** Number of items; the index wraps from the last back to the first. */
  count: number;
  /** Time each item stays before the next one shows. */
  intervalMs: number;
  /**
   * Whether keyboard focus inside holds it (default true). The hero reviews keep moving while
   * focused (user); they still hold on hover and have a pause button.
   */
  holdOnFocus?: boolean;
};

/**
 * Index for a carousel that moves on by itself (A1 reviews, six drivers, member stories), with
 * the controls WCAG 2.2.2 asks for: it holds while the pointer or keyboard focus is on it, the
 * visitor can pause it, and it never starts for people who prefer reduced motion.
 */
export function useAutoAdvance({ count, intervalMs, holdOnFocus = true }: AutoAdvanceOptions) {
  const [index, setIndex] = useState(0);
  // null until the visitor presses play or pause: until then, reduced motion decides.
  const [isPlayingChoice, setIsPlayingChoice] = useState<boolean | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const isReducedMotion = usePrefersReducedMotion();

  const isPlaying = isPlayingChoice ?? !isReducedMotion;
  const isRunning = isPlaying && !isHovered && !(holdOnFocus && isFocused) && count > 1;

  // Time left for the current item. A hold or pause keeps it, so the timer (and a progress bar
  // paused with it) carries on from where it stopped instead of starting again.
  const remainingMsRef = useRef(intervalMs);

  // Every new item, including one chosen by hand, gets a full interval. Declared before the
  // timer so it runs first.
  useEffect(() => {
    remainingMsRef.current = intervalMs;
  }, [index, intervalMs]);

  useEffect(() => {
    if (!isRunning) return;
    const startedAt = Date.now();
    const timer = setTimeout(
      () => setIndex((current) => (current + 1) % count),
      remainingMsRef.current,
    );
    return () => {
      clearTimeout(timer);
      remainingMsRef.current = Math.max(0, remainingMsRef.current - (Date.now() - startedAt));
    };
  }, [isRunning, index, count, intervalMs]);

  const goTo = useCallback((next: number) => setIndex(((next % count) + count) % count), [count]);

  return {
    index,
    goTo,
    next: () => goTo(index + 1),
    previous: () => goTo(index - 1),
    /** The visitor's play/pause state (the pause button shows this). */
    isPlaying,
    /** Whether it is actually moving now (playing, and not held by hover or focus). */
    isRunning,
    togglePlaying: () => setIsPlayingChoice(!isPlaying),
    /** Spread on the carousel's container: hover or focus inside holds it still. */
    holdProps: {
      onMouseEnter: () => setIsHovered(true),
      onMouseLeave: () => setIsHovered(false),
      onFocus: () => setIsFocused(true),
      onBlur: (event: FocusEvent<HTMLElement>) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsFocused(false);
      },
    },
  };
}
