// Test-only data shaped like the identity API's responses (references/api-reference.md).
// No real patient data: Jane Test / test@example.com.
import { ApiError, type ProblemDetails } from '@/lib/api-client';
import type { SessionResponse } from '@/lib/auth';
import { TEST_USER } from '@/test/account';

import type { RegistrationResponse } from './types';

export const REGISTRATION: RegistrationResponse = {
  registrationId: 'reg-1',
  email: 'test@example.com',
  phoneMasked: '+1•••••••2290',
  codeExpiresAt: '2026-12-01T10:10:00.000Z',
  resendAvailableAt: '2026-12-01T10:00:30.000Z',
};

export const SESSION: SessionResponse = {
  accessToken: 'access-token-1',
  accessTokenExpiresAt: '2026-12-01T10:15:00.000Z',
  user: TEST_USER,
};

/** An API error as the identity service sends it. */
export function apiError(status: number, code: string, extra: Partial<ProblemDetails> = {}) {
  return new ApiError(status, { status, code, title: extra.detail, ...extra });
}
