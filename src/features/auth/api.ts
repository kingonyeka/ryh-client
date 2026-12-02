import { api } from '@/lib/api-client';
import type { SessionResponse } from '@/lib/auth';

import type { LoginRequest } from './types';

// Identity log-in endpoints (references/api-reference.md → Log in with a password). Public: no
// bearer token. The response sets the refresh cookie, which api() allows via credentials.

/** Logs in with email and password; the response starts the session. */
export function login(request: LoginRequest) {
  return api<SessionResponse>('/auth/login', { method: 'POST', body: request, auth: false });
}
