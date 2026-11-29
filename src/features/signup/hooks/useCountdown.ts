'use client';

import { useCallback, useEffect, useState } from 'react';

const ONE_SECOND_MS = 1000;
const SECONDS_PER_MINUTE = 60;

/** Counts down once per second after `start()`; `isRunning` turns false at zero. */
export function useCountdown(durationSeconds: number) {
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setTimeout(() => setSecondsLeft((seconds) => seconds - 1), ONE_SECOND_MS);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const start = useCallback(() => setSecondsLeft(durationSeconds), [durationSeconds]);

  return { secondsLeft, isRunning: secondsLeft > 0, start };
}

/** 30 → "00:30", 75 → "01:15". */
export function formatCountdown(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / SECONDS_PER_MINUTE);
  const seconds = totalSeconds % SECONDS_PER_MINUTE;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}
