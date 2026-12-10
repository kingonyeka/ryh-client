'use client';

import { useMutation } from '@tanstack/react-query';

import { emailLimitMessage } from '@/lib/email-limit';
import { saveFile } from '@/lib/save-file';

import { downloadProfilePdf, emailProfile, type ProfileEmailRecipient } from '../api';

const FALLBACK_FILENAME = 'reclaim-assessment-profile.pdf';

/** "Email me my profile": members send no recipient (the API uses their account email). */
export function useEmailProfile(assessmentId: string) {
  return useMutation({
    mutationFn: (recipient?: ProfileEmailRecipient) => emailProfile(assessmentId, recipient),
  });
}

/** What to say when sending failed. */
export function emailErrorMessage(error: unknown) {
  return (
    emailLimitMessage(error, 'your profile') ??
    "We couldn't send your profile. Please check your connection and try again."
  );
}

/** "Download PDF": fetched with the token (a plain link can't send it), then saved. */
export function useDownloadProfilePdf(assessmentId: string) {
  return useMutation({
    mutationFn: async () => {
      const { blob, filename } = await downloadProfilePdf(assessmentId);
      saveFile(blob, filename ?? FALLBACK_FILENAME);
    },
  });
}
