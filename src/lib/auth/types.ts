/** The signed-in person, as identity returns it with every new session. */
export type SessionUser = {
  id: string;
  fullName: string;
  /** Filled in from fullName for older accounts, so always there. */
  firstName: string;
  lastName: string;
  email: string;
  /** null for accounts created with Google or Apple. */
  phone: string | null;
  emailVerified: boolean;
  phoneVerified: boolean;
  createdAt: string;
  /** null until the member adds a photo. */
  avatarUrl: string | null;
  /** IANA zone, e.g. "America/New_York". */
  timeZone: string | null;
  /** When they finished or skipped the product tour; null: not yet. */
  tour?: { completedAt: string | null } | null;
  /** When "Delete my account" erases it; null unless they asked for that. */
  deletionScheduledFor?: string | null;
};

/** Every successful sign-in (sign-up, password, link, Google, Apple) returns this shape. */
export type SessionResponse = {
  accessToken: string;
  accessTokenExpiresAt: string;
  user: SessionUser;
};

export type RefreshResponse = {
  accessToken: string;
  accessTokenExpiresAt: string;
};

export type Address = {
  line1: string;
  line2: string | null;
  city: string;
  region: string;
  postalCode: string;
  /** 2 letters, e.g. "US". */
  country: string;
};

export type EmergencyContact = { name: string; relationship: string; phone: string };

/** The member's latest 12-week program enrolment. */
export type Programme = {
  name: string;
  /** "Spring 2027 cohort" */
  cohort: string;
  status: 'active' | 'paused' | 'ended' | 'completed';
  /** YYYY-MM-DD */
  startsOn: string;
};

/** GET /account/me */
export type Account = SessionUser & {
  hasPassword: boolean;
  /** null when the account has no password (Google or Apple only). */
  passwordChangedAt: string | null;
  /** null until set (optional: older answers leave them out). */
  address?: Address | null;
  emergencyContact?: EmergencyContact | null;
  /** null if they've never enrolled in the 12-week program. */
  programme?: Programme | null;
};
