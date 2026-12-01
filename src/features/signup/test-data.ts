// Test-only data shaped like the identity API's responses (references/api-reference.md).
// No real patient data: Jane Test / test@example.com.
import { ApiError, type ProblemDetails } from '@/lib/api-client';
import type { SessionResponse } from '@/lib/auth';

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
  user: {
    id: 'user-1',
    fullName: 'Jane Test',
    email: 'test@example.com',
    phone: '+15550142290',
    emailVerified: true,
    phoneVerified: true,
    createdAt: '2026-12-01T10:00:00.000Z',
  },
};

/** An API error as the identity service sends it. */
export function apiError(status: number, code: string, extra: Partial<ProblemDetails> = {}) {
  return new ApiError(status, { status, code, title: extra.detail, ...extra });
}
