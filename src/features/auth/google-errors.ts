import { getErrorCode } from '@/lib/api-client';

// Codes POST /auth/google can answer with (references/api-reference.md → Google and Apple).
export const GOOGLE_ERROR = {
  notConfigured: 'provider_not_configured',
  unavailable: 'provider_unavailable',
  tokenInvalid: 'provider_token_invalid',
  emailNotVerified: 'email_not_verified_by_provider',
  conflict: 'sign_in_conflict',
  accountDisabled: 'account_disabled',
} as const;

export type GoogleErrorMessage = { title: string; body: string };

const MESSAGES: Record<string, GoogleErrorMessage> = {
  [GOOGLE_ERROR.notConfigured]: {
    title: 'Google sign-in isn’t available yet',
    body: 'Please use your email instead.',
  },
  [GOOGLE_ERROR.unavailable]: {
    title: 'We couldn’t reach Google',
    body: 'Please try again in a moment, or use your email instead.',
  },
  [GOOGLE_ERROR.tokenInvalid]: {
    title: 'Google sign-in didn’t work',
    body: 'Please try again, or use your email instead.',
  },
  [GOOGLE_ERROR.emailNotVerified]: {
    title: 'Your Google email isn’t verified',
    body: 'Verify it with Google first, or sign up with your email instead.',
  },
  [GOOGLE_ERROR.conflict]: {
    title: 'That didn’t go through',
    body: 'Please try Google sign-in once more.',
  },
  [GOOGLE_ERROR.accountDisabled]: {
    title: 'This account is disabled',
    body: 'Please contact us so we can help.',
  },
};

const FALLBACK: GoogleErrorMessage = {
  title: 'Something went wrong',
  body: 'Please check your connection and try again.',
};

/** Friendly words for a failed Google sign-in. */
export function describeGoogleError(error: unknown): GoogleErrorMessage {
  const code = getErrorCode(error);
  return (code && MESSAGES[code]) || FALLBACK;
}

/** Google is switched off on the server: hide the button rather than offer it again. */
export function isGoogleSwitchedOff(error: unknown) {
  return getErrorCode(error) === GOOGLE_ERROR.notConfigured;
}
