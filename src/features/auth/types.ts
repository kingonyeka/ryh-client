/** POST /auth/login */
export type LoginRequest = {
  email: string;
  password: string;
  /** Keeps the refresh cookie for 30 days instead of until the browser closes. */
  rememberMe: boolean;
};

/** POST /auth/magic-link ("Email me a sign-in link" and "Resend link"). */
export type SignInLinkRequest = {
  email: string;
  /** Remembered with the link, so the session it starts lasts 30 days. */
  rememberMe: boolean;
};

/** 202 from POST /auth/magic-link. */
export type SignInLinkResponse = {
  email: string;
  expiresAt: string;
  resendAvailableAt: string;
};

/** Kept in memory between /login and /login/link-sent (never in the URL or storage). */
export type LoginState = Partial<SignInLinkResponse & { rememberMe: boolean }>;
