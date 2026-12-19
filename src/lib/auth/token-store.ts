// The access token lives in memory only (never localStorage/sessionStorage): a page reload
// clears it, and the app gets a new one from the httpOnly refresh cookie.
let accessToken: string | null = null;
// After a reload nobody knows yet whether there's a session: no token doesn't mean signed out.
let hasCheckedSession = false;
const listeners = new Set<() => void>();

/**
 * A yes/no flag (never the token) saying someone signed in on this browser. The refresh cookie
 * can't be read from the page, so without it every visitor's first page would ask the server to
 * renew a session, and signed-out visitors would get a 401 (a console error PageSpeed marks down).
 */
export const SIGNED_IN_HINT_KEY = 'ryh.signed-in';

function writeHint(isSignedIn: boolean) {
  try {
    if (isSignedIn) localStorage.setItem(SIGNED_IN_HINT_KEY, '1');
    else localStorage.removeItem(SIGNED_IN_HINT_KEY);
  } catch {
    // Storage blocked (private mode): mightHaveSession() then always asks the server.
  }
}

/** False only when this browser has no sign-in on record, so renewing is sure to be refused. */
export function mightHaveSession() {
  try {
    return localStorage.getItem(SIGNED_IN_HINT_KEY) !== null;
  } catch {
    return true;
  }
}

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
  writeHint(token !== null);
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
