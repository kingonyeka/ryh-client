import { safeLink, visibleAnnouncements } from './announcements';
import { makeAnnouncement } from './test-data';

describe('visibleAnnouncements', () => {
  it('puts the most serious first', () => {
    const info = makeAnnouncement({ id: 'i', level: 'info' });
    const critical = makeAnnouncement({ id: 'c', level: 'critical' });
    const warning = makeAnnouncement({ id: 'w', level: 'warning' });

    const ids = visibleAnnouncements([info, critical, warning], new Set()).map(({ id }) => id);

    expect(ids).toEqual(['c', 'w', 'i']);
  });

  it('leaves out dismissed ones, but never one that cannot be dismissed', () => {
    const closable = makeAnnouncement({ id: 'a' });
    const fixed = makeAnnouncement({ id: 'b', dismissible: false });

    const ids = visibleAnnouncements([closable, fixed], new Set(['a', 'b'])).map(({ id }) => id);

    expect(ids).toEqual(['b']);
  });
});

describe('safeLink', () => {
  it('keeps our own pages and web addresses', () => {
    expect(safeLink('/coaching')).toEqual({ href: '/coaching', isExternal: false });
    expect(safeLink('https://example.com/news')).toEqual({
      href: 'https://example.com/news',
      isExternal: true,
    });
  });

  it.each(['javascript:alert(1)', 'data:text/html,hi', '//other.site/page', 'not a link', ''])(
    'drops %p',
    (url) => {
      expect(safeLink(url)).toBeNull();
    },
  );

  it('has nothing to show without a link', () => {
    expect(safeLink(null)).toBeNull();
    expect(safeLink(undefined)).toBeNull();
  });
});
