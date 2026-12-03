import { formatTimeAgo } from './time-ago';

const NOW = new Date('2026-12-03T12:00:00.000Z');

describe('formatTimeAgo', () => {
  it.each([
    ['2026-12-03T11:59:30.000Z', 'just now'],
    ['2026-12-03T12:05:00.000Z', 'just now'],
    ['2026-12-03T11:55:00.000Z', '5 minutes ago'],
    ['2026-12-03T09:00:00.000Z', '3 hours ago'],
    ['2026-12-02T12:00:00.000Z', '1 day ago'],
    ['2026-11-19T12:00:00.000Z', '2 weeks ago'],
    ['2026-09-01T12:00:00.000Z', '3 months ago'],
    ['2024-11-01T12:00:00.000Z', '2 years ago'],
  ])('describes %s as "%s"', (iso, expected) => {
    expect(formatTimeAgo(new Date(iso), NOW)).toBe(expected);
  });
});
