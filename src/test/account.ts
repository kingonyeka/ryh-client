// Test-only people shaped like the identity API's responses (references/api-reference.md).
// No real patient data: Jane Test / test@example.com.
import type { Account, SessionUser } from '@/lib/auth';

/** The `user` in a sign-in response. */
export const TEST_USER: SessionUser = {
  id: 'user-1',
  fullName: 'Jane Test',
  firstName: 'Jane',
  lastName: 'Test',
  email: 'test@example.com',
  phone: '+15550142290',
  emailVerified: true,
  phoneVerified: true,
  createdAt: '2026-12-01T10:00:00.000Z',
  avatarUrl: null,
  timeZone: 'America/New_York',
};

/** GET /account/me for the same person. */
export const TEST_ACCOUNT: Account = {
  ...TEST_USER,
  hasPassword: true,
  passwordChangedAt: '2026-12-01T10:00:00.000Z',
};
