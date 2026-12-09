import { z } from 'zod';

/*
 * Guest checkout tokens (approved exception to the no-tokens-in-storage rule, flow.md
 * "Decisions"). People who aren't signed in get one token per assessment, booking and order;
 * the API wants it back on every request. They live in sessionStorage, so they last for this tab
 * only, and are cleared once the booking or enrollment is confirmed. Nothing else goes here: no
 * answers, names or other health data.
 */
const STORAGE_KEY = 'ryh.checkout';

const guestSessionSchema = z.object({
  assessmentId: z.string().optional(),
  assessmentToken: z.string().optional(),
  bookingToken: z.string().optional(),
  orderToken: z.string().optional(),
});

export type GuestSession = z.infer<typeof guestSessionSchema>;

const GUEST_TOKEN_HEADERS = {
  assessmentToken: 'X-Assessment-Token',
  bookingToken: 'X-Booking-Token',
  orderToken: 'X-Order-Token',
} as const;

export type GuestTokenKind = keyof typeof GUEST_TOKEN_HEADERS;

const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

/** Calls `listener` whenever this module changes the stored session (for useSyncExternalStore). */
export function subscribeToGuestSession(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The stored JSON as-is: a stable snapshot for useSyncExternalStore ('' when nothing is stored). */
export function getGuestSessionSnapshot() {
  return getStorage()?.getItem(STORAGE_KEY) ?? '';
}

function getStorage(): Storage | null {
  return typeof window === 'undefined' ? null : window.sessionStorage;
}

/** What this tab holds; empty on the server or when nothing is stored. */
export function getGuestSession(): GuestSession {
  const storage = getStorage();
  const raw = storage?.getItem(STORAGE_KEY);
  if (!storage || !raw) return {};

  try {
    const parsed = guestSessionSchema.safeParse(JSON.parse(raw));
    if (parsed.success) return parsed.data;
  } catch {
    // Not JSON: fall through and drop it.
  }
  storage.removeItem(STORAGE_KEY);
  return {};
}

/** Merges `patch` into the stored session; `undefined` values remove a field. */
export function setGuestSession(patch: GuestSession) {
  const storage = getStorage();
  if (!storage) return;

  const next: Record<string, string | undefined> = { ...getGuestSession(), ...patch };
  const defined = Object.fromEntries(Object.entries(next).filter(([, value]) => value));
  storage.setItem(STORAGE_KEY, JSON.stringify(defined));
  notify();
}

export function clearGuestSession() {
  getStorage()?.removeItem(STORAGE_KEY);
  notify();
}

/** Request headers for `api()` with the guest tokens asked for that this tab holds. */
export function guestHeaders(...kinds: GuestTokenKind[]): Record<string, string> {
  const session = getGuestSession();
  const headers: Record<string, string> = {};
  for (const kind of kinds) {
    const token = session[kind];
    if (token) headers[GUEST_TOKEN_HEADERS[kind]] = token;
  }
  return headers;
}
