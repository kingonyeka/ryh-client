'use client';

import { useQuery } from '@tanstack/react-query';

import { getFeedStatus, getProgramFeedStatus } from '../api';
import { isFeedSynced, syncStatus, type CalendarKind, type SyncState } from '../sync-state';

export const CALENDAR_SYNC_QUERY_KEY = ['calendar-sync'] as const;

/** While they're adding it, check every few seconds so the dialog notices straight away. */
const WATCH_EVERY_MS = 5_000;

async function loadSyncState(): Promise<SyncState> {
  const [all, program] = await Promise.all([
    getFeedStatus(),
    // Only matters to people who added the older link; never blocks the answer.
    getProgramFeedStatus().catch(() => null),
  ]);
  // Read the clock here, not during render.
  const now = Date.now();
  return { isSynced: isFeedSynced(all, now), hasProgramFeed: isFeedSynced(program, now) };
}

type Options = { isWatching?: boolean };

/**
 * Whether their calendar already has our link: one shared check for every "Sync calendar" button.
 * Checked again when they come back to the tab (they add it in Google, in another tab). Errors
 * count as not synced, so the button still shows.
 */
export function useCalendarSync(calendar: CalendarKind, { isWatching = false }: Options = {}) {
  const query = useQuery({
    queryKey: CALENDAR_SYNC_QUERY_KEY,
    queryFn: loadSyncState,
    refetchOnWindowFocus: true,
    refetchInterval: (current) =>
      isWatching && !current.state.data?.isSynced ? WATCH_EVERY_MS : false,
  });
  const state =
    query.isError && !query.data ? { isSynced: false, hasProgramFeed: false } : query.data;

  return {
    status: syncStatus(state, calendar),
    /** The older program-only link is in their calendar, but not the one link. */
    hasOnlyProgramFeed: Boolean(state?.hasProgramFeed && !state.isSynced),
  };
}
