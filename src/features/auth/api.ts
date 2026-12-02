import { api } from '@/lib/api-client';
import type { SessionResponse } from '@/lib/auth';

import type { LoginRequest, SignInLinkRequest, SignInLinkResponse } from './types';

// Identity log-in endpoints (references/api-reference.md → Log in with a password). Public: no
// bearer token. The response sets the refresh cookie, which api() allows via credentials.

/** Logs in with email and password; the response starts the session. */
export function login(request: LoginRequest) {
  return api<SessionResponse>('/auth/login', { method: 'POST', body: request, auth: false });
}

/** Emails a one-time sign-in link (also "Resend link"; a new link cancels the old one). */
export function requestSignInLink(request: SignInLinkRequest) {
  return api<SignInLinkResponse>('/auth/magic-link', {
    method: 'POST',
    body: request,
    auth: false,
  });
}
