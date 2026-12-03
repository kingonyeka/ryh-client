import { api } from '@/lib/api-client';
import type { Account } from '@/lib/auth';

import type { PasswordChange, PasswordChangeResult, ProfilePatch } from './types';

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
