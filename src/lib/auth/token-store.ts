// The access token lives in memory only (never localStorage/sessionStorage): a page reload
// clears it, and the app gets a new one from the httpOnly refresh cookie.
let accessToken: string | null = null;
// After a reload nobody knows yet whether there's a session: no token doesn't mean signed out.
let hasCheckedSession = false;
const listeners = new Set<() => void>();

export function getAccessToken() {
  return accessToken;
}

/** False from a page load until the session is restored, refused, started or ended. */
export function isSessionKnown() {
  return hasCheckedSession;
}

export function setAccessToken(token: string | null) {
  accessToken = token;
  hasCheckedSession = true;
  listeners.forEach((listener) => listener());
}

export function subscribeToAccessToken(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Tests only: what a page reload does to this module. */
export function forgetSession() {
  accessToken = null;
  hasCheckedSession = false;
}
