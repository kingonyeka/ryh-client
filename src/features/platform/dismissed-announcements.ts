'use client';

import { useSyncExternalStore } from 'react';

// Announcements closed on this browser, by id (as the API suggests). Only ids: no personal or
// health data. The newest few are kept, as old announcements end anyway.
const KEY = 'ryh.dismissed-announcements';
const MAX_KEPT = 50;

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

function readRaw() {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function parse(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

/** The ids dismissed on this browser, and a way to dismiss one. */
export function useDismissedAnnouncements() {
  const raw = useSyncExternalStore(subscribe, readRaw, () => null);
  const ids = parse(raw);

  return {
    dismissed: new Set(ids),
    dismiss(id: string) {
      const next = [...parse(readRaw()).filter((kept) => kept !== id), id].slice(-MAX_KEPT);
      try {
        window.localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        // Storage blocked: it comes back on the next visit, which is all we can do.
      }
      notify();
    },
  };
}
