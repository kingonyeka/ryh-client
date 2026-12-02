import { maskEmail } from '@/lib/mask-email';

import type { SignInLinkResponse } from './types';

// The API's stated link lifetime (references/api-reference.md → Sign-in link), used when the
// expiry time can't be read.
const LINK_LIFETIME_MINUTES = 15;
const MS_PER_MINUTE = 60_000;

/** Whole minutes until the link expires, as the API reports it. */
export function minutesUntilExpiry(expiresAt: string, now = Date.now()) {
  const expires = Date.parse(expiresAt);
  if (Number.isNaN(expires)) return LINK_LIFETIME_MINUTES;
  return Math.max(1, Math.round((expires - now) / MS_PER_MINUTE));
}

/** LI·04 toast: "Sign-in link sent / Check t•••@example.com. The link expires in 15 minutes." */
export function linkSentToast({ email, expiresAt }: SignInLinkResponse) {
  const minutes = minutesUntilExpiry(expiresAt);
  return {
    title: 'Sign-in link sent',
    description: `Check ${maskEmail(email)}. The link expires in ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}.`,
  };
}
