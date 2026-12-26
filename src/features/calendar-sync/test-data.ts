import type { FeedLink, FeedStatus } from './schemas';

const HOUR_MS = 60 * 60 * 1000;
const ago = (hours: number) => new Date(Date.now() - hours * HOUR_MS).toISOString();

export const FEED_URL = 'https://api.example.com/v1/calendar/all/tok.ics';
export const FEED_WEBCAL = 'webcal://api.example.com/v1/calendar/all/tok.ics';
export const FEED_GOOGLE = `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(FEED_WEBCAL)}`;

/** GET /calendar-feed (or /coaching/calendar) before there's any link. */
export const NO_FEED: FeedStatus = {
  url: null,
  webcalUrl: null,
  syncedAt: null,
  lastFetchedAt: null,
};

/** A link that's been made but no calendar has fetched yet. */
export const UNSYNCED_FEED: FeedStatus = { ...NO_FEED, url: FEED_URL, webcalUrl: FEED_WEBCAL };

/** Google fetched it two days ago, and again `lastHoursAgo` hours ago. */
export function syncedFeed(lastHoursAgo = 1): FeedStatus {
  return {
    url: FEED_URL,
    webcalUrl: FEED_WEBCAL,
    syncedAt: ago(48),
    lastFetchedAt: ago(lastHoursAgo),
  };
}

/** POST /calendar-feed → 201. */
export const FEED_LINK: FeedLink = {
  url: FEED_URL,
  webcalUrl: FEED_WEBCAL,
  googleUrl: FEED_GOOGLE,
  syncedAt: null,
  lastFetchedAt: null,
};
