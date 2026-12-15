'use client';

import { useMemo, useSyncExternalStore } from 'react';

const ONE_SECOND_MS = 1000;
const ONE_MINUTE_MS = 60 * ONE_SECOND_MS;

function subscribe(onTick: () => void) {
  const timer = setInterval(onTick, ONE_SECOND_MS);
  return () => clearInterval(timer);
}

// The start of the current minute, so a component only renders again when the minute changes.
const getSnapshot = () => Math.floor(Date.now() / ONE_MINUTE_MS) * ONE_MINUTE_MS;
const getServerSnapshot = () => undefined;

/** The time now, to the minute; undefined on the server and while hydrating. */
export function useNow() {
  const minute = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return useMemo(() => (minute === undefined ? undefined : new Date(minute)), [minute]);
}
