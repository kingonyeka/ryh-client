'use client';

import { useCallback, useEffect, useState } from 'react';

const ONE_SECOND_MS = 1000;
const SECONDS_PER_MINUTE = 60;
const SECONDS_PER_HOUR = 3600;

/**
 * Counts down once per second after `start()`; `isRunning` turns false at zero.
 * `start(seconds)` overrides the default length, e.g. with a server-provided wait.
 */
export function useCountdown(durationSeconds: number) {
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setTimeout(() => setSecondsLeft((seconds) => seconds - 1), ONE_SECOND_MS);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const start = useCallback(
    (seconds: number = durationSeconds) => setSecondsLeft(Math.max(0, Math.ceil(seconds))),
    [durationSeconds],
  );

  return { secondsLeft, isRunning: secondsLeft > 0, start };
}

/** Whole seconds from now until an ISO time; null if the time can't be read. */
export function secondsUntil(isoTime: string) {
  const target = Date.parse(isoTime);
  if (Number.isNaN(target)) return null;
  return Math.max(0, Math.ceil((target - Date.now()) / ONE_SECOND_MS));
}

/** 30 → "00:30", 75 → "01:15". */
export function formatCountdown(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / SECONDS_PER_MINUTE);
  const seconds = totalSeconds % SECONDS_PER_MINUTE;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

/** 45 → "0:45", 75 → "1:15" (minutes without a leading zero, as on LI·04). */
export function formatShortCountdown(totalSeconds: number) {
  const pad = (value: number) => String(value).padStart(2, '0');
  const seconds = totalSeconds % SECONDS_PER_MINUTE;
  // A care-team payment link holds the time for 24 hours: "23:59:12" rather than "1439:12".
  if (totalSeconds >= SECONDS_PER_HOUR) {
    const hours = Math.floor(totalSeconds / SECONDS_PER_HOUR);
    const minutes = Math.floor((totalSeconds % SECONDS_PER_HOUR) / SECONDS_PER_MINUTE);
    return `${hours}:${pad(minutes)}:${pad(seconds)}`;
  }
  const minutes = Math.floor(totalSeconds / SECONDS_PER_MINUTE);
  return `${minutes}:${pad(seconds)}`;
}
