import type { SignupDetails } from './schemas';

export type StartSignupResponse = {
  registrationId: string;
};

export type IdempotentRequestOptions = {
  idempotencyKey: string;
};

/** What the sign-up steps share in memory. Never persisted: it holds personal data. */
export type SignupState = Partial<SignupDetails & StartSignupResponse>;
