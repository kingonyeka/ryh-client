import type { ChannelSettings, QuietHours } from './schemas';

/** PATCH /account/profile: only the fields that changed. */
export type ProfilePatch = {
  firstName?: string;
  lastName?: string;
};

/** POST /account/password. Accounts without a password (Google or Apple) leave out the current one. */
export type PasswordChange = {
  currentPassword?: string;
  newPassword: string;
};

/** 200 from POST /account/password. This device stays signed in; every other one is signed out. */
export type PasswordChangeResult = {
  passwordUpdated: true;
  passwordChangedAt: string;
  otherDevicesSignedOut: number;
};

/** PUT /account/notification-preferences: the changed rows only, and/or quiet hours. */
export type NotificationPreferencesUpdate = {
  channels?: Record<string, ChannelSettings>;
  quietHours?: Partial<QuietHours>;
};

// Billing (PY·01, PY·02). TODO(commerce): the commerce service doesn't exist yet; these are the
// shapes the screens need, filled from fixtures until its endpoints are published.
export type BillingStatus = 'included' | 'paid' | 'failed';

export type PaymentMethod = {
  /** "Visa", "HSA" */
  brand: string;
  last4: string;
};

export type ReceiptLine = {
  title: string;
  description?: string;
  /** Negative for a credit. */
  amountCents: number;
};

export type Receipt = {
  number: string;
  orderNumber: string;
  /** "New York, NY 10001"; the name comes from the account. */
  billedToLocation: string;
  lines: ReceiptLine[];
  subtotalCents: number;
  taxCents: number;
  totalCents: number;
  isHsaEligible: boolean;
  /** Failed payments only. */
  declineReason?: string;
};

export type BillingRecord = {
  id: string;
  /** When the charge was made (or tried), ISO 8601. */
  chargedAt: string;
  title: string;
  description: string;
  /** null for items included in a program. */
  method: PaymentMethod | null;
  amountCents: number;
  currency: string;
  status: BillingStatus;
  /** Paid and failed charges have one; included items don't. */
  receipt?: Receipt;
};
