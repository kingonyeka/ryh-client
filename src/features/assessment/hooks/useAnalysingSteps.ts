'use client';

import { useEffect, useState } from 'react';

import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

export const ANALYSING_STEPS = [
  'Scoring your answers',
  'Mapping your metabolic drivers',
  'Matching your best next step',
] as const;

/** Each step shows for this long, so 09b reads as three steps (user: about 2.5s in all). */
export const STEP_MS = 800;

type AnalysingStepsOptions = {
  /** The profile has arrived. */
  isLoaded: boolean;
  /** Skip the steps (the profile was already loaded, e.g. coming back to the page). */
  isSkipped: boolean;
};

/**
 * Steps through 09b's three steps, one every STEP_MS. The last step keeps working until the
 * profile arrives; with reduced motion the profile shows as soon as it's loaded.
 */
export function useAnalysingSteps({ isLoaded, isSkipped }: AnalysingStepsOptions) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [elapsedSteps, setElapsedSteps] = useState(0);
  const isTimed = !isSkipped && !prefersReducedMotion;

  useEffect(() => {
    if (!isTimed) return;
    const timer = setInterval(() => {
      setElapsedSteps((steps) => Math.min(steps + 1, ANALYSING_STEPS.length));
    }, STEP_MS);
    return () => clearInterval(timer);
  }, [isTimed]);

  // The steps can't finish before the profile is here, nor (when timed) before their time.
  const lastWorkingStep = ANALYSING_STEPS.length - 1;
  const doneSteps = isLoaded
    ? isTimed
      ? elapsedSteps
      : ANALYSING_STEPS.length
    : Math.min(elapsedSteps, lastWorkingStep);

  return { doneSteps, isFinished: doneSteps === ANALYSING_STEPS.length };
}
