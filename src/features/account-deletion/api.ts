import { api } from '@/lib/api-client';

import type { DeletionReason } from './constants';
import { deletionCodeSchema, scheduledDeletionSchema } from './schemas';

// "Delete my account" (references/api-reference.md → Account). Members only.

/** Emails a 6-digit code that confirms it. Nothing is deleted yet. */
export async function requestDeletionCode() {
  return deletionCodeSchema.parse(await api<unknown>('/account/deletion/code', { method: 'POST' }));
}

export type DeletionConfirmation = { code: string; reason?: DeletionReason };

/** With the code: signs the member out everywhere, and erases the account 30 days later. */
export async function scheduleDeletion(confirmation: DeletionConfirmation) {
  return scheduledDeletionSchema.parse(
    await api<unknown>('/account', { method: 'DELETE', body: confirmation }),
  );
}

/** "Keep my account", during the 30 days. Safe to repeat. */
export async function cancelDeletion() {
  await api<unknown>('/account/deletion/cancel', { method: 'POST' });
}
