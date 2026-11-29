import type { SignupDetails } from './schemas';

export type StartSignupResponse = {
  registrationId: string;
};

export type VerifyCodeRequest = {
  registrationId: string;
  code: string;
};

export type VerifyCodeResponse = {
  verificationToken: string;
};

export type ResendCodeRequest = {
  registrationId: string;
};

export type CompleteSignupRequest = {
  verificationToken: string;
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
  SignupDetails & StartSignupResponse & VerifyCodeResponse & { firstName: string }
>;
