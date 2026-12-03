import { z } from 'zod';

// PATCH /account/profile rule: names are 1–50 characters.
const NAME_MAX_LENGTH = 50;

function nameField(label: string) {
  return z
    .string()
    .trim()
    .min(1, `Enter your ${label}`)
    .max(NAME_MAX_LENGTH, `Use ${NAME_MAX_LENGTH} characters or fewer`);
}

/** P2·45 Personal details: the parts of the profile the member can edit here. */
export const personalDetailsSchema = z.object({
  firstName: nameField('first name'),
  lastName: nameField('last name'),
});

export type PersonalDetails = z.infer<typeof personalDetailsSchema>;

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
