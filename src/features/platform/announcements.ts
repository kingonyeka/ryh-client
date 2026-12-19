import { ANNOUNCEMENT_LEVELS, type Announcement } from './schemas';

const SEVERITY = (level: Announcement['level']) => ANNOUNCEMENT_LEVELS.indexOf(level);

/**
 * What to show: everything the API sends (it only sends what's live now), minus the ones this
 * browser dismissed, most serious first. One that can't be dismissed always shows.
 */
export function visibleAnnouncements(
  announcements: readonly Announcement[],
  dismissed: ReadonlySet<string>,
) {
  return announcements
    .filter((announcement) => !(announcement.dismissible && dismissed.has(announcement.id)))
    .sort((a, b) => SEVERITY(a.level) - SEVERITY(b.level));
}

export type SafeLink = { href: string; isExternal: boolean };

/**
 * An announcement's link, only if it's a page of ours ("/coaching") or a web address. Anything
 * else (`javascript:`, `data:`, "//other.site") is dropped: the link comes from the admin app, not
 * from our code.
 */
export function safeLink(url: string | null | undefined): SafeLink | null {
  if (!url) return null;
  if (url.startsWith('/') && !url.startsWith('//')) return { href: url, isExternal: false };
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return { href: parsed.href, isExternal: true };
    }
  } catch {
    // Not an address at all.
  }
  return null;
}
