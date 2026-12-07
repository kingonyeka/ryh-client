import { api } from '@/lib/api-client';
import type { SessionResponse } from '@/lib/auth';

import type {
  GoogleSessionResponse,
  GoogleSignInRequest,
  LoginRequest,
  PasswordResetRequest,
  PasswordResetResponse,
  ResetCheckResponse,
  ResetPasswordRequest,
  SignInLinkRequest,
  SignInLinkResponse,
} from './types';

// Identity log-in endpoints (references/api-reference.md → Log in with a password). Public: no
// bearer token. The response sets the refresh cookie, which api() allows via credentials.

/** Logs in with email and password; the response starts the session. */
export function login(request: LoginRequest) {
  return api<SessionResponse>('/auth/login', { method: 'POST', body: request, auth: false });
}

/**
 * Signs in (or signs up) with the ID token from Google's button. New accounts answer 201 with
 * isNewUser true; existing ones 200. Either way the response starts the session.
 */
export function signInWithGoogle(request: GoogleSignInRequest) {
  return api<GoogleSessionResponse>('/auth/google', {
    method: 'POST',
    body: request,
    auth: false,
  });
}

/** Emails a one-time sign-in link (also "Resend link"; a new link cancels the old one). */
export function requestSignInLink(request: SignInLinkRequest) {
  return api<SignInLinkResponse>('/auth/magic-link', {
    method: 'POST',
    body: request,
    auth: false,
  });
}

/**
 * Signs in with the token from the emailed link. It works once: expired, used or replaced links
 * answer 400 link_invalid_or_expired.
 */
export function verifySignInLink(token: string) {
  return api<SessionResponse>('/auth/magic-link/verify', {
    method: 'POST',
    body: { token },
    auth: false,
  });
}

/**
 * Emails a link to choose a new password (also "Resend link"). Always 202, whether or not the
 * account exists, so this can't be used to find out who has an account.
 */
export function requestPasswordReset(request: PasswordResetRequest) {
  return api<PasswordResetResponse>('/auth/password/forgot', {
    method: 'POST',
    body: request,
    auth: false,
  });
}

/** Is the emailed reset link still good? 410 reset_link_expired / 400 link_invalid if not. */
export function checkResetLink(token: string) {
  return api<ResetCheckResponse>('/auth/password/reset/check', {
    method: 'POST',
    body: { token },
    auth: false,
  });
}

/** Sets the new password. The API then signs the account out everywhere, this device included. */
export function resetPassword(request: ResetPasswordRequest) {
  return api<{ passwordUpdated: boolean }>('/auth/password/reset', {
    method: 'POST',
    body: request,
    auth: false,
  });
}
