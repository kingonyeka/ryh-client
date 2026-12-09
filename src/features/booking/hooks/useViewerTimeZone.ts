'use client';

import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};
const getSnapshot = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
const getServerSnapshot = () => undefined;

/** The browser's time zone, e.g. "Africa/Lagos"; undefined on the server and while hydrating. */
export function useViewerTimeZone() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
