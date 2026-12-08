'use client';

import { useRef, type ReactNode } from 'react';

import { useMotionAllowed } from '../../hooks/useMotionAllowed';
import { useScrollReveal } from '../../hooks/useScrollReveal';

/**
 * Blocks marked `data-reveal` inside fade up as they scroll into view (user: more storytelling).
 * Without JavaScript, or for people who prefer reduced motion, everything simply shows.
 */
export function ScrollReveal({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const isOn = useMotionAllowed();
  useScrollReveal(ref, isOn);

  return (
    <div ref={ref} data-motion={isOn ? 'on' : undefined} className={className}>
      {children}
    </div>
  );
}
