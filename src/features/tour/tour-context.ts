'use client';

import { createContext, use, useEffect, useRef } from 'react';

import { useAccount } from '@/hooks/useAccount';

type TourContextValue = {
  /** Opens the welcome. A replay saves nothing. */
  start: (options: { isReplay: boolean }) => void;
};

/** Outside the portal there's no tour, so starting it does nothing. */
export const TourContext = createContext<TourContextValue>({ start: () => undefined });

export const useTour = () => use(TourContext);

/**
 * Shows the tour to a member who hasn't finished or skipped it, once the page is ready for it. An
 * account without `tour` (an older answer) counts as done, and one that's being deleted isn't asked.
 */
export function useAutoStartTour(isPageReady: boolean) {
  const { start } = useTour();
  const account = useAccount();
  const isDue = account.data?.tour?.completedAt === null && !account.data.deletionScheduledFor;
  // Once per visit to the page: it must never start over part-way through.
  const hasStarted = useRef(false);

  useEffect(() => {
    if (!isPageReady || !isDue || hasStarted.current) return;
    hasStarted.current = true;
    start({ isReplay: false });
  }, [isPageReady, isDue, start]);
}
