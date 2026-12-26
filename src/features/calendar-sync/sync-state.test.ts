import { isFeedSynced, SYNC_FRESH_MS, syncStatus } from './sync-state';
import { NO_FEED, syncedFeed, UNSYNCED_FEED } from './test-data';

const HOUR = 60 * 60 * 1000;

describe('isFeedSynced', () => {
  const now = Date.now();

  it('is false until a calendar app has fetched the link', () => {
    expect(isFeedSynced(null, now)).toBe(false);
    expect(isFeedSynced(NO_FEED, now)).toBe(false);
    expect(isFeedSynced(UNSYNCED_FEED, now)).toBe(false);
  });

  it('is true while the calendar keeps fetching it', () => {
    expect(isFeedSynced(syncedFeed(1), now)).toBe(true);
  });

  it('is false once nothing has fetched it for 3 days: it was most likely removed', () => {
    const freshHours = SYNC_FRESH_MS / HOUR;
    expect(isFeedSynced(syncedFeed(freshHours - 1), now)).toBe(true);
    expect(isFeedSynced(syncedFeed(freshHours + 1), now)).toBe(false);
  });
});

describe('syncStatus', () => {
  it('is checking until the status is known', () => {
    expect(syncStatus(undefined, 'consultations')).toBe('checking');
  });

  it('only lets the older program link count for the program', () => {
    const state = { isSynced: false, hasProgramFeed: true };
    expect(syncStatus(state, 'program')).toBe('synced');
    expect(syncStatus(state, 'consultations')).toBe('not-synced');
  });

  it('counts the one link for everything', () => {
    const state = { isSynced: true, hasProgramFeed: false };
    expect(syncStatus(state, 'program')).toBe('synced');
    expect(syncStatus(state, 'consultations')).toBe('synced');
  });
});
