import { api } from '@/lib/api-client';

import { feedLinkSchema, feedStatusSchema } from './schemas';

const OUTLOOK_NAME = 'Reclaim Your Health';

/** The one calendar link's sync status (consultations and program), making none. */
export async function getFeedStatus() {
  return feedStatusSchema.parse(await api<unknown>('/calendar-feed'));
}

/**
 * The older program-only link's status. People who added it before the one link existed already
 * have the classes in their calendar.
 */
export async function getProgramFeedStatus() {
  return feedStatusSchema.parse(await api<unknown>('/coaching/calendar'));
}

/**
 * "Sync calendar": the one link with every consultation and the program's classes and deadlines.
 * The API gives the same link every time, so a calendar can't get them twice.
 */
export async function createFeed() {
  const link = feedLinkSchema.parse(await api<unknown>('/calendar-feed', { method: 'POST' }));
  return {
    ...link,
    outlookUrl: `https://outlook.live.com/calendar/0/addfromweb?url=${encodeURIComponent(link.url)}&name=${encodeURIComponent(OUTLOOK_NAME)}`,
  };
}
