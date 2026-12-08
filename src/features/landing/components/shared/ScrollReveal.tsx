'use client';

import { useRef, type ReactNode } from 'react';

import { useMotionAllowed } from '../../hooks/useMotionAllowed';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import { useScrollToHash } from '../../hooks/useScrollToHash';

/**
 * Blocks marked `data-reveal` inside fade up as they scroll into view (user: more storytelling).
 * Without JavaScript, or for people who prefer reduced motion, everything simply shows.
 */
export function ScrollReveal({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const isOn = useMotionAllowed();
  useScrollReveal(ref, isOn);
  // Every marketing page has one ScrollReveal, so it also makes `/page#section` links land.
  useScrollToHash();

  return (
    <div ref={ref} data-motion={isOn ? 'on' : undefined}>
      {children}
    </div>
  );
}
