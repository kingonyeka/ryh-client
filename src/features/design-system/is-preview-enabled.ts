import { env } from '@/env';

/** The /design-system preview is a development aid; production builds answer 404. */
export function isPreviewEnabled(nodeEnv: string = env.NODE_ENV) {
  return nodeEnv !== 'production';
}
