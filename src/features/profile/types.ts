import type { Address, EmergencyContact } from '@/lib/auth';

import type { ChannelSettings, QuietHours } from './schemas';

/**
 * PATCH /account/profile: only the fields that changed; null clears a section. Names can't be
 * changed (the API answers `400 name_not_editable`).
 */
export type ProfilePatch = {
  timeZone?: string;
  address?: (Omit<Address, 'line2'> & { line2?: string | null }) | null;
  emergencyContact?: EmergencyContact | null;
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

// Billing (PY·01): one row per successful payment, built from GET /orders.
export type BillingStatus = 'paid' | 'refunded';

export type BillingRecord = {
  /** The payment's id (its receipt is under the order). */
  id: string;
  orderId: string;
  /** ISO 8601. */
  paidAt: string;
  /** The order's items, e.g. "12-Week Metabolic Reset". */
  title: string;
  /** "Payment 1 of 3", or the order reference when paid in full. */
  description: string;
  /** In the currency's smallest unit. */
  amount: number;
  currency: string;
  status: BillingStatus;
  hasReceipt: boolean;
};
