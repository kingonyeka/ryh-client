import { env } from '@/env';

import { coverSrc } from './cover-image';

export type AdImage = { src: string; isOptimized: boolean };

/**
 * An advert's picture, only from our own hosts (user, 2026-12-25): a picture from another site
 * would tell that site who reads which health article. Cloudinary and Vimeo go through
 * next/image's optimiser like the covers. Pictures the team uploads come from the API, which
 * redirects to the file store, so they load as they are. Anything else: no picture.
 */
export function adImage(url: string | null | undefined): AdImage | null {
  const optimized = coverSrc(url);
  if (optimized) return { src: optimized, isOptimized: true };
  if (!url) return null;
  try {
    const image = new URL(url);
    const apiOrigin = new URL(env.NEXT_PUBLIC_API_URL).origin;
    return image.origin === apiOrigin ? { src: image.href, isOptimized: false } : null;
  } catch {
    return null;
  }
}

const WEB_PROTOCOLS = new Set(['https:', 'http:']);

/** The advertiser's page, when it's a web address (never `javascript:` or the like). */
export function adHref(url: string) {
  try {
    const link = new URL(url);
    return WEB_PROTOCOLS.has(link.protocol) ? link.href : null;
  } catch {
    return null;
  }
}
