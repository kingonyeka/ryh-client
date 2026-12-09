'use client';

import { useCallback, useEffect, useRef } from 'react';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
// Browsers without a `scrollend` event: a swipe counts as finished after this long without scrolling.
const SCROLL_SETTLE_MS = 150;

function cardWidth(track: HTMLElement) {
  return (track.firstElementChild as HTMLElement | null)?.offsetWidth ?? 0;
}

type LoopingTrackOptions = {
  /** Distinct items; the row holds them repeated several times. */
  count: number;
  /** The item at the row's left edge (0 … count − 1). Changing it moves the row. */
  index: number;
  /** Where a swipe (or any scroll the row didn't start) came to rest, as an item index. */
  onSettle: (index: number) => void;
};

/**
 * A scrolling row that never reaches an end (user: the stories loop). The row holds the items
 * several times over and rests in the second copy; after every move it jumps, unseen, to the same
 * card in that copy, so the arrows, the timer and swipes can always carry on. A new `index` moves
 * the shortest way round. Returns the ref for the row.
 */
export function useLoopingTrack({ count, index, onSettle }: LoopingTrackOptions) {
  const trackRef = useRef<HTMLElement | null>(null);
  // The card at the left edge, counted across every copy; the second copy starts at `count`.
  const positionRef = useRef(count);
  // The item the row shows (or is moving to), to tell our own moves from a new `index`.
  const shownRef = useRef(0);
  // Where a move the row started is heading (px). Until it gets there, a scroll that ends
  // elsewhere was cut short by the next move (e.g. a quick second click), not a swipe.
  const targetRef = useRef<number | null>(null);

  const normalise = useCallback(
    (position: number) => count + ((((position - count) % count) + count) % count),
    [count],
  );

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const delta = (((index - shownRef.current) % count) + count) % count;
    if (delta === 0) return;

    const step = delta <= count / 2 ? delta : delta - count;
    shownRef.current = index;
    const width = cardWidth(track);
    // Start from the middle copy, so a run of steps never scrolls past the last copy.
    const from = normalise(positionRef.current);
    if (from !== positionRef.current) track.scrollTo?.({ left: from * width, behavior: 'auto' });
    positionRef.current = from + step;
    targetRef.current = positionRef.current * width;
    const isReducedMotion = window.matchMedia?.(REDUCED_MOTION_QUERY).matches ?? false;
    track.scrollTo?.({
      left: positionRef.current * width,
      behavior: isReducedMotion ? 'auto' : 'smooth',
    });
  }, [index, count, normalise]);

  return useCallback(
    (track: HTMLElement | null) => {
      trackRef.current = track;
      if (!track) return;

      // Same card at the left edge, in the middle copy (on load, and when card widths change).
      const place = () => {
        targetRef.current = null;
        positionRef.current = normalise(positionRef.current);
        track.scrollTo?.({ left: positionRef.current * cardWidth(track), behavior: 'auto' });
      };
      const settle = () => {
        const width = cardWidth(track);
        if (width === 0) return;
        if (targetRef.current !== null) {
          if (Math.abs(track.scrollLeft - targetRef.current) > 1) return;
          targetRef.current = null;
        }
        const resting = normalise(Math.round(track.scrollLeft / width));
        if (Math.abs(track.scrollLeft - resting * width) > 1) {
          track.scrollTo?.({ left: resting * width, behavior: 'auto' });
        }
        positionRef.current = resting;
        shownRef.current = resting - count;
        onSettle(resting - count);
      };

      let timer: ReturnType<typeof setTimeout> | undefined;
      const settleSoon = () => {
        clearTimeout(timer);
        timer = setTimeout(settle, SCROLL_SETTLE_MS);
      };
      const hasScrollEnd = 'onscrollend' in window;
      const eventName = hasScrollEnd ? 'scrollend' : 'scroll';
      const handler = hasScrollEnd ? settle : settleSoon;

      // The visitor takes over: whatever they scroll to counts.
      const handleInput = () => {
        targetRef.current = null;
      };
      const inputEvents = ['pointerdown', 'touchstart', 'wheel'] as const;

      place();
      track.addEventListener(eventName, handler);
      for (const name of inputEvents) {
        track.addEventListener(name, handleInput, { passive: true });
      }
      const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(place);
      observer?.observe(track);
      return () => {
        clearTimeout(timer);
        track.removeEventListener(eventName, handler);
        for (const name of inputEvents) track.removeEventListener(name, handleInput);
        observer?.disconnect();
      };
    },
    [count, normalise, onSettle],
  );
}
