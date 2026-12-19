import { z } from 'zod';

/** Most serious first: the order the API sends them, and the order they're shown. */
export const ANNOUNCEMENT_LEVELS = ['critical', 'warning', 'info'] as const;

const announcementSchema = z.object({
  id: z.string(),
  title: z.string(),
  message: z.string().nullish(),
  // A level the app doesn't know yet is shown as plain information.
  level: z.enum(ANNOUNCEMENT_LEVELS).catch('info'),
  linkLabel: z.string().nullish(),
  linkUrl: z.string().nullish(),
  dismissible: z.boolean().catch(true),
  startsAt: z.string().nullish(),
  endsAt: z.string().nullish(),
});

const maintenanceSchema = z.object({
  enabled: z.boolean(),
  message: z.string().nullish(),
  endsAt: z.string().nullish(),
});

/**
 * GET /platform/status: loaded once per visit. A part the app can't read falls back to "nothing
 * to show", so a change on the API never takes the site down.
 */
export const platformStatusSchema = z.object({
  maintenance: maintenanceSchema.catch({ enabled: false, message: null, endsAt: null }),
  announcements: z.array(announcementSchema).catch([]),
  flags: z.record(z.string(), z.boolean()).catch({}),
});

export type Announcement = z.infer<typeof announcementSchema>;
export type AnnouncementLevel = Announcement['level'];
export type PlatformStatus = z.infer<typeof platformStatusSchema>;
