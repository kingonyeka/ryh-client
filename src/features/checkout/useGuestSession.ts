'use client';

import { useMemo, useSyncExternalStore } from 'react';

import {
  getGuestSession,
  getGuestSessionSnapshot,
  subscribeToGuestSession,
  type GuestSession,
} from './guest-tokens';

// The server can't see sessionStorage: null there (and while hydrating) means "not read yet".
const getServerSnapshot = () => null;

export type GuestSessionState = GuestSession & {
  /** False on the server and during hydration, before sessionStorage has been read. */
  isReady: boolean;
};

/** The guest tokens and assessment id this tab holds, updating when they change. */
export function useGuestSession(): GuestSessionState {
  const raw = useSyncExternalStore(
    subscribeToGuestSession,
    getGuestSessionSnapshot,
    getServerSnapshot,
  );

  return useMemo(
    () => (raw === null ? { isReady: false } : { ...getGuestSession(), isReady: true }),
    [raw],
  );
}
