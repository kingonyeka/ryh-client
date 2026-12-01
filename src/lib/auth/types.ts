/** The signed-in person, as identity returns it with every new session. */
export type SessionUser = {
  id: string;
  fullName: string;
  email: string;
  /** null for accounts created with Google or Apple. */
  phone: string | null;
  emailVerified: boolean;
  phoneVerified: boolean;
  createdAt: string;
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
};
