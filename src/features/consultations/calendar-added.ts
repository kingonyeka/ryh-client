'use client';

import { useSyncExternalStore } from 'react';

import { useAccount } from '@/hooks/useAccount';

import type { CalendarFeed } from './components/CalendarSyncDialog';

// "Added to calendar" (feedback round 5). The API doesn't say whether a calendar link was made
// (backend request), so this browser remembers when the member picked a calendar: per account,
// which calendar and the day. No health data and no tokens.

const PREFIX = 'ryh.calendar-added.';
type Added = Partial<Record<CalendarFeed, string>>;

const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('storage', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

function read(accountId: string | undefined): Added {
  if (!accountId || typeof window === 'undefined') return {};
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(PREFIX + accountId) ?? '{}');
    return parsed && typeof parsed === 'object' ? (parsed as Added) : {};
  } catch {
    return {};
  }
}

/** When each calendar was added on this browser, and a way to mark one added. */
export function useCalendarAdded() {
  const accountId = useAccount().data?.id;
  const snapshot = useSyncExternalStore(
    subscribe,
    () => (accountId ? window.localStorage.getItem(PREFIX + accountId) : null),
    () => null,
  );
  const added = snapshot === null ? {} : read(accountId);

  return {
    addedAt: (feed: CalendarFeed) => added[feed],
    isAdded: (feeds: readonly CalendarFeed[]) => feeds.every((feed) => Boolean(added[feed])),
    markAdded(feed: CalendarFeed) {
      if (!accountId) return;
      const next = { ...read(accountId), [feed]: new Date().toISOString() };
      window.localStorage.setItem(PREFIX + accountId, JSON.stringify(next));
      notify();
    },
  };
}
