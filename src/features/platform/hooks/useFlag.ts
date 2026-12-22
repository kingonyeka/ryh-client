'use client';

import { usePlatformStatus } from './usePlatformStatus';

/** The feature flags the patient app follows, by the API's key. */
export const FLAGS = {
  /** "Join the waitlist" when no cohort takes sign-ups. */
  coachingWaitlist: 'coaching.waitlist',
} as const;

export type FlagKey = (typeof FLAGS)[keyof typeof FLAGS];

/**
 * Whether a feature is on. Only a flag the API lists as `false` turns it off: a flag that isn't
 * listed, or a status that hasn't loaded, leaves the feature as it is (user, 2026-12-19), so
 * nothing disappears because the admin app hasn't set the flag up.
 */
export function useFlag(key: FlagKey) {
  const { data } = usePlatformStatus();
  return data?.flags[key] !== false;
}
