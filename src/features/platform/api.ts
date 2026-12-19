import { api } from '@/lib/api-client';

import { platformStatusSchema } from './schemas';

/**
 * GET /platform/status: maintenance mode, announcements and feature flags. Public; with a token,
 * members also get members' announcements.
 */
export async function getPlatformStatus() {
  return platformStatusSchema.parse(await api<unknown>('/platform/status'));
}
