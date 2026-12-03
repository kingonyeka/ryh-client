import { api } from '@/lib/api-client';
import type { Account } from '@/lib/auth';

import { BILLING_FIXTURES } from './fixtures/billing';
import { notificationPreferencesSchema } from './schemas';
import type {
  BillingRecord,
  NotificationPreferencesUpdate,
  PasswordChange,
  PasswordChangeResult,
  ProfilePatch,
} from './types';

// Identity account endpoints (references/api-reference.md → Account). Every call needs the
// member's bearer token, which api() sends by default.

/** "Save changes": updates only the fields sent and returns the whole account, as GET /me does. */
export function updateProfile(patch: ProfilePatch) {
  return api<Account>('/account/profile', { method: 'PATCH', body: patch });
}

const PHOTO_FIELD = 'photo';
const PHOTO_FILENAME = 'photo.jpg';

/** "Save photo": uploads the cropped JPEG; the account comes back with the new avatarUrl. */
export function uploadPhoto(photo: Blob) {
  const form = new FormData();
  form.append(PHOTO_FIELD, photo, PHOTO_FILENAME);
  return api<Account>('/account/photo', { method: 'PUT', body: form });
}

/** "Remove photo": the account comes back with avatarUrl null. */
export function removePhoto() {
  return api<Account>('/account/photo', { method: 'DELETE' });
}

/** Undo on the photo toast: brings back the photo from before the last change or removal. */
export function undoPhoto() {
  return api<Account>('/account/photo/undo', { method: 'POST' });
}

/** Security → "Update password". */
export function changePassword(change: PasswordChange) {
  return api<PasswordChangeResult>('/account/password', { method: 'POST', body: change });
}

const NOTIFICATION_PREFERENCES_PATH = '/account/notification-preferences';

// The rows on screen come from this response, so it's checked before use.
async function notificationPreferences(request: Promise<unknown>) {
  return notificationPreferencesSchema.parse(await request);
}

/** NT·02: the switch table and quiet hours. */
export function getNotificationPreferences() {
  return notificationPreferences(api<unknown>(NOTIFICATION_PREFERENCES_PATH));
}

/** "Save preferences" (changed rows only), and Undo (the previous values). */
export function updateNotificationPreferences(update: NotificationPreferencesUpdate) {
  return notificationPreferences(
    api<unknown>(NOTIFICATION_PREFERENCES_PATH, { method: 'PUT', body: update }),
  );
}

/** "Reset to default". */
export function resetNotificationPreferences() {
  return notificationPreferences(api<unknown>(NOTIFICATION_PREFERENCES_PATH, { method: 'DELETE' }));
}

/**
 * PY·01 billing history, newest first.
 * TODO(commerce): fetch it with api() once the commerce service publishes its billing endpoint;
 * until then the screen shows fixtures in the shape it will need (`BillingRecord`).
 */
export async function getBillingHistory(): Promise<BillingRecord[]> {
  return BILLING_FIXTURES;
}
