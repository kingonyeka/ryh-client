import type { CSSProperties } from 'react';

// Every page hero rises into place in sequence on load (user). "motion-safe" keeps it still for
// people who prefer reduced motion; the keyframes live in globals.css (`animate-rise`).
const ENTRANCE_STEP_MS = 120;

/** Class for each hero block that rises in on load. */
export const ENTRANCE_CLASS = 'motion-safe:animate-rise';

/** Delay for the hero block at this position (0 = first to appear). */
export function entrance(step: number): CSSProperties {
  return { animationDelay: `${step * ENTRANCE_STEP_MS}ms` };
}
