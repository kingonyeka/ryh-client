import { getErrorCode, getFieldErrors, RATE_LIMITED } from '@/lib/api-client';

import { ContactUnavailableError } from './api';
import { CONTACT_EMAIL, CONTACT_PHONE } from './content/contact';

export type ContactErrorMessage = { title: string; body: string };

const FALLBACK = `You can also email ${CONTACT_EMAIL} or call ${CONTACT_PHONE}.`;

/** Friendly words for a failed send. Never the raw error. */
export function contactErrorMessage(error: unknown): ContactErrorMessage {
  if (error instanceof ContactUnavailableError) {
    return {
      title: 'We can’t send messages from the website yet',
      body: `Please email ${CONTACT_EMAIL} or call ${CONTACT_PHONE}. We reply within one working day.`,
    };
  }
  if (Object.keys(getFieldErrors(error)).length > 0) {
    return { title: 'Some details need another look', body: 'Check the highlighted fields.' };
  }
  if (getErrorCode(error) === RATE_LIMITED) {
    return {
      title: 'Too many requests',
      body: `Please wait a minute and try again. ${FALLBACK}`,
    };
  }
  return { title: 'We couldn’t send your request', body: `Please try again. ${FALLBACK}` };
}
