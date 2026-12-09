'use client';

import { useMutation } from '@tanstack/react-query';

import { getErrorCode } from '@/lib/api-client';
import { getRetryAfterSeconds } from '@/lib/rate-limit';

import { downloadProfilePdf, emailProfile, type ProfileEmailRecipient } from '../api';

const TOO_MANY_EMAILS = 'too_many_emails';
const SECONDS_PER_MINUTE = 60;
const FALLBACK_FILENAME = 'reclaim-assessment-profile.pdf';

/** "Email me my profile": members send no recipient (the API uses their account email). */
export function useEmailProfile(assessmentId: string) {
  return useMutation({
    mutationFn: (recipient?: ProfileEmailRecipient) => emailProfile(assessmentId, recipient),
  });
}

/** What to say when sending failed. */
export function emailErrorMessage(error: unknown) {
  if (getErrorCode(error) !== TOO_MANY_EMAILS) {
    return "We couldn't send your profile. Please check your connection and try again.";
  }
  const seconds = getRetryAfterSeconds(error);
  if (typeof seconds !== 'number') {
    return "You've emailed your profile 3 times this hour. Please try again later.";
  }
  const minutes = Math.max(1, Math.ceil(seconds / SECONDS_PER_MINUTE));
  return `You've emailed your profile 3 times this hour. Try again in ${minutes} ${
    minutes === 1 ? 'minute' : 'minutes'
  }.`;
}

/** Saves a file the browser already holds, under `name`. */
function saveFile(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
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
