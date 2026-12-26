import type { FeedStatus } from './schemas';

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * How recent the last fetch must be to still count as synced. Google fetches a subscribed
 * calendar every few hours, so a link nothing has fetched for 3 days was most likely removed.
 */
export const SYNC_FRESH_MS = 3 * DAY_MS;

/** Which calendar a button is about: the program's spots also accept the older program link. */
export type CalendarKind = 'consultations' | 'program';

export type SyncState = {
  /** The one link (consultations and program) is in a calendar. */
  isSynced: boolean;
  /** The older program-only link is in a calendar. */
  hasProgramFeed: boolean;
};

export type SyncStatus = 'checking' | 'synced' | 'not-synced';

/**
 * The API can't see inside a calendar: it knows when a calendar app first fetched the link and
 * when it last did. Fetched once, and recently, means it's in someone's calendar.
 */
export function isFeedSynced(feed: FeedStatus | null, now: number) {
  if (!feed?.syncedAt || !feed.lastFetchedAt) return false;
  return now - Date.parse(feed.lastFetchedAt) <= SYNC_FRESH_MS;
}

export function syncStatus(state: SyncState | undefined, calendar: CalendarKind): SyncStatus {
  if (!state) return 'checking';
  const isSynced = state.isSynced || (calendar === 'program' && state.hasProgramFeed);
  return isSynced ? 'synced' : 'not-synced';
}
