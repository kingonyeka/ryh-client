import { api, apiBlob } from '@/lib/api-client';
import type { Account } from '@/lib/auth';

import {
  contactCodeSentSchema,
  notificationPreferencesSchema,
  ordersSchema,
  receiptEmailSchema,
  receiptSchema,
} from './schemas';
import type {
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

// The newest orders are enough for the billing history; the API returns at most 50 a page.
const ORDERS_PAGE_SIZE = 50;

/** PY·01: the member's orders, newest first, with their successful payments. */
export async function getOrders() {
  return ordersSchema.parse(await api<unknown>(`/orders?limit=${ORDERS_PAGE_SIZE}`));
}

const receiptPath = (orderId: string, paymentId: string) =>
  `/orders/${encodeURIComponent(orderId)}/payments/${encodeURIComponent(paymentId)}/receipt`;

/** PY·02: one payment's receipt. */
export async function getReceipt(orderId: string, paymentId: string) {
  return receiptSchema.parse(await api<unknown>(receiptPath(orderId, paymentId)));
}

/** "Download PDF": fetched with the token (a plain link can't send it). */
export function downloadReceiptPdf(orderId: string, paymentId: string) {
  return apiBlob(`${receiptPath(orderId, paymentId)}?format=pdf`);
}

/** "Email receipt": sent to the order's email (the only address it can go to). */
export async function emailReceipt(orderId: string, paymentId: string) {
  return receiptEmailSchema.parse(
    await api<unknown>(`${receiptPath(orderId, paymentId)}/email`, { method: 'POST' }),
  );
}

/** Which contact detail is being changed; the API's path and body use the same word. */
export type ContactKind = 'email' | 'phone';

/**
 * "Send code": a 6-digit code goes to the new email (or by text to the new number). Nothing
 * changes until the code is entered. Asking again sends a new code (after 30 seconds).
 */
export async function requestContactChange(kind: ContactKind, value: string) {
  return contactCodeSentSchema.parse(
    await api<unknown>(`/account/${kind}/change`, { method: 'POST', body: { [kind]: value } }),
  );
}

/** "Confirm": the code from the new address; the account comes back with it. */
export function verifyContactChange(kind: ContactKind, code: string) {
  return api<Account>(`/account/${kind}/verify`, { method: 'POST', body: { code } });
}
