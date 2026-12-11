import type { SessionResponse } from '@/lib/auth';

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

/** POST /auth/password/forgot ("Email me a reset link" and "Resend link"). */
export type PasswordResetRequest = { email: string };

/** 202 from POST /auth/password/forgot, sent whether or not the account exists. */
export type PasswordResetResponse = { email: string; resendAvailableAt: string };

/**
 * Kept in memory between the log-in screens (never in the URL or storage): the sign-in link
 * (/login → /login/link-sent) and the reset link (/forgot-password → /forgot-password/sent).
 */
export type LoginState = Partial<
  SignInLinkResponse & {
    rememberMe: boolean;
    resetEmail: string;
    resetResendAvailableAt: string;
  }
>;

/** 200 from POST /auth/password/reset/check: the link is good for this account. */
export type ResetCheckResponse = { email: string };

/** POST /auth/password/reset */
export type ResetPasswordRequest = { token: string; password: string };

/** POST /auth/google */
export type GoogleSignInRequest = { idToken: string; rememberMe: boolean };

/** POST /auth/google: the usual session, plus whether the account was just created. */
export type GoogleSessionResponse = SessionResponse & { isNewUser: boolean };

// The "You're booked" email link (references/api-reference.md → Booking sign-in link).
export type CodeChannel = 'sms' | 'email';

/** POST /auth/booking-link and …/resend: a code was sent. */
export type BookingLinkChallenge = {
  challengeId: string;
  channel: CodeChannel;
  /** Already masked: "•••• 4567" or "t•••@example.com". */
  destination: string;
  /** Which channels can be used ("Send to email instead"). */
  channels: Record<CodeChannel, boolean>;
  codeExpiresAt: string;
  resendAvailableAt: string;
  firstName: string;
};

export type BookingLinkConfirmRequest = {
  challengeId: string;
  code: string;
  /** "Set a password (optional)". */
  password?: string;
};

export type BookingLinkSession = SessionResponse & { passwordSet: boolean };
