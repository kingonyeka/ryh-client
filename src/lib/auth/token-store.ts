// The access token lives in memory only (never localStorage/sessionStorage): a page reload
// clears it, and the app gets a new one from the httpOnly refresh cookie.
let accessToken: string | null = null;
const listeners = new Set<() => void>();

export function getAccessToken() {
  return accessToken;
}

export function setAccessToken(token: string | null) {
  accessToken = token;
  listeners.forEach((listener) => listener());
}

export function subscribeToAccessToken(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
