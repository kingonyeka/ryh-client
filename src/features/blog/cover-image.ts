/**
 * Hosts `next/image` may load covers from: must match `images.remotePatterns` in next.config.ts.
 * A cover pasted from anywhere else shows the category panel instead (user, 2026-12-25).
 */
const COVER_HOSTS = new Set(['res.cloudinary.com', 'i.vimeocdn.com']);

/** A cover's or author photo's address when the app can show it, else null. */
export function coverSrc(url: string | null | undefined) {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && COVER_HOSTS.has(parsed.hostname) ? url : null;
  } catch {
    return null;
  }
}
