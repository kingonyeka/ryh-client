import { api } from '../api-client';
import { setAccessToken } from './token-store';
import type { SessionResponse } from './types';

/** Keeps the access token from a sign-in response (the refresh cookie is set by the API). */
export function startSession(session: SessionResponse) {
  setAccessToken(session.accessToken);
}

/** Ends the session on the server (clears the refresh cookie) and forgets the access token. */
export async function logout() {
  try {
    await api<void>('/auth/logout', { method: 'POST', auth: false });
  } finally {
    setAccessToken(null);
  }
}
