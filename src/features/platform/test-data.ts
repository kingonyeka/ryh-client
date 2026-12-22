import type { Announcement, PlatformStatus } from './schemas';

/** An announcement as GET /platform/status sends it (the API reference's example). */
export function makeAnnouncement(overrides: Partial<Announcement> = {}): Announcement {
  return {
    id: 'ann-1',
    title: 'New cohort opens Jan 6',
    message: 'Places are limited.',
    level: 'info',
    linkLabel: 'See dates',
    linkUrl: '/coaching',
    dismissible: true,
    startsAt: '2026-12-12T09:00:00.000Z',
    endsAt: null,
    ...overrides,
  };
}

/** GET /platform/status: no maintenance, no announcements, no flags, unless given. */
export function makeStatus(overrides: Partial<PlatformStatus> = {}): PlatformStatus {
  return {
    maintenance: { enabled: false, message: null, endsAt: null },
    announcements: [],
    flags: {},
    ...overrides,
  };
}
