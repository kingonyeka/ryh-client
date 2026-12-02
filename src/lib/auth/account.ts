import { api, refreshAccessToken } from '../api-client';
import { getAccessToken } from './token-store';
import type { Account } from './types';

/** GET /account/me for the signed-in person. */
function getAccount() {
  return api<Account>('/account/me');
}

/**
 * The signed-in account, or null when nobody is signed in. After a reload the access token is
 * gone from memory, so the session is first restored from the refresh cookie.
 */
export async function getCurrentAccount(): Promise<Account | null> {
  if (!getAccessToken()) {
    const token = await refreshAccessToken();
    if (!token) return null;
  }
  return getAccount();
}
