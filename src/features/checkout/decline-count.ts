'use client';

import { useSyncExternalStore } from 'react';

// How many times the bank has declined one order in this tab, so the payment page can suggest the
// bank or the care team after a few tries (newest fixes). Only the order id and a number: no health
// data, no tokens. Lost with the tab, which is fine: it's only for the advice.

const PREFIX = 'ryh.declines.';
/** From this many declines on, suggest calling the bank or the care team. */
export const DECLINES_BEFORE_HELP = 3;

const listeners = new Set<() => void>();

function read(orderId: string) {
  try {
    const value = Number(window.sessionStorage.getItem(PREFIX + orderId));
    return Number.isFinite(value) ? value : 0;
  } catch {
    // Storage switched off: the advice just never shows.
    return 0;
  }
}

/** Counts one decline of this order (the processing page calls it once per decline). */
export function countDecline(orderId: string) {
  try {
    window.sessionStorage.setItem(PREFIX + orderId, String(read(orderId) + 1));
  } catch {
    return;
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Declines of this order so far in this tab; 0 on the server and while hydrating. */
export function useDeclineCount(orderId: string | undefined) {
  return useSyncExternalStore(
    subscribe,
    () => (orderId ? read(orderId) : 0),
    () => 0,
  );
}
