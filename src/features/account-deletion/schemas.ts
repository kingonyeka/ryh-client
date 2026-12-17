import { z } from 'zod';

/** POST /account/deletion/code */
export const deletionCodeSchema = z.object({
  /** Masked: "t•••@example.com". */
  sentTo: z.string(),
  expiresAt: z.string(),
  resendAvailableAt: z.string(),
});

/** DELETE /account: when everything is erased. */
export const scheduledDeletionSchema = z.object({ scheduledFor: z.string() });
