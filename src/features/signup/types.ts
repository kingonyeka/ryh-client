import type { SignupDetails } from './schemas';

export type CodeChannel = 'email' | 'sms';

/** POST /auth/register and POST /auth/register/resend */
export type RegistrationResponse = {
  registrationId: string;
  email: string;
  /** null when the member signed up without a phone. */
  phoneMasked: string | null;
  /** Where the code went: ["email"], or ["email", "sms"] with a phone. */
  sentTo?: CodeChannel[];
  codeExpiresAt: string;
  /** When "Resend code" works again (ISO 8601, UTC). */
  resendAvailableAt: string;
};

export type VerifyCodeRequest = {
  registrationId: string;
  code: string;
};

/** POST /auth/register/verify. Keep the token in memory for step 3 (valid 30 minutes). */
export type VerifyCodeResponse = {
  registrationToken: string;
  expiresAt: string;
};

export type ResendCodeRequest = {
  registrationId: string;
};

export type CompleteSignupRequest = {
  registrationToken: string;
  password: string;
};

export type IdempotentRequestOptions = {
  idempotencyKey: string;
};

/**
 * What the sign-up steps share in memory. Never persisted: it holds personal data.
 * The password is deliberately not part of it.
 */
export type SignupState = Partial<
  SignupDetails & {
    registrationId: string;
    registrationToken: string;
    firstName: string;
    /** `?next=` from step 1: where the last step continues to. */
    next: string;
    /** From the register answer: where the code was sent. */
    sentTo: CodeChannel[];
  }
>;
