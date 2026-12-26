import { z } from 'zod';

/**
 * GET /calendar-feed and GET /coaching/calendar: the link and its sync status, making none (all
 * null when there's no link). `syncedAt`: when a calendar app first fetched it; `lastFetchedAt`:
 * the latest fetch (calendar apps fetch again every few hours).
 */
export const feedStatusSchema = z.object({
  url: z.string().nullable(),
  webcalUrl: z.string().nullable(),
  syncedAt: z.string().nullable(),
  lastFetchedAt: z.string().nullable(),
});

/** POST /calendar-feed → 201: the one link (consultations and program), the same every time. */
export const feedLinkSchema = z.object({
  url: z.string(),
  webcalUrl: z.string(),
  googleUrl: z.string(),
  syncedAt: z.string().nullable(),
  lastFetchedAt: z.string().nullable(),
});

export type FeedStatus = z.infer<typeof feedStatusSchema>;
export type FeedLink = z.infer<typeof feedLinkSchema>;
