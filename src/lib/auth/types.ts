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

/** GET /account/me */
export type Account = SessionUser & {
  hasPassword: boolean;
  /** null when the account has no password (Google or Apple only). */
  passwordChangedAt: string | null;
};
