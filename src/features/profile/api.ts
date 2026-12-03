import { api } from '@/lib/api-client';
import type { Account } from '@/lib/auth';

import type { ProfilePatch } from './types';

// Identity account endpoints (references/api-reference.md → Account). Every call needs the
// member's bearer token, which api() sends by default.

/** "Save changes": updates only the fields sent and returns the whole account, as GET /me does. */
export function updateProfile(patch: ProfilePatch) {
  return api<Account>('/account/profile', { method: 'PATCH', body: patch });
}
