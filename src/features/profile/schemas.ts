import { z } from 'zod';

const channelSettingsSchema = z.object({
  email: z.boolean(),
  sms: z.boolean(),
  inApp: z.boolean(),
});

/** GET, PUT and DELETE /account/notification-preferences all return this. */
export const notificationPreferencesSchema = z.object({
  /** Keyed by topic, e.g. `visitReminders`. */
  channels: z.record(z.string(), channelSettingsSchema),
  /** Topics whose email can't be turned off. */
  required: z.array(z.string()),
  quietHours: z.object({ enabled: z.boolean(), start: z.string(), end: z.string() }),
  timeZone: z.string().nullable(),
  isDefault: z.boolean(),
});

export type ChannelSettings = z.infer<typeof channelSettingsSchema>;
export type NotificationPreferences = z.infer<typeof notificationPreferencesSchema>;
export type QuietHours = NotificationPreferences['quietHours'];
