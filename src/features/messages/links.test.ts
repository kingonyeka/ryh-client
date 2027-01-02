import { isMessageOnScreen, newMessageHref, newMessageTopic } from './links';
import { dayLabel, whenLabel } from './message-dates';
import { topicView } from './topics';

const topicIn = (href: string) => newMessageTopic(new URLSearchParams(href.split('?')[1]));

describe('newMessageTopic', () => {
  it('reads the topic a link asked for', () => {
    expect(topicIn(newMessageHref('billing'))).toBe('billing');
    expect(topicIn('/messages')).toBeUndefined();
    expect(topicIn('/messages?new=1&topic=nonsense')).toBe('consultation');
  });
});

describe('topicView', () => {
  it("prefers the care team's subject, and copes with a topic it doesn't know", () => {
    expect(topicView({ topic: 'billing', subject: 'Your refund' }).about).toBe('Your refund');
    expect(topicView({ topic: 'billing' }).about).toBe('Payments & receipts');
    expect(topicView({ topic: 'something-new' }).title).toBe('Care team');
  });
});

describe('message dates', () => {
  const now = new Date('2026-12-17T15:00:00Z');

  it('names the day, and gives the time for today', () => {
    expect(dayLabel('2026-12-17T09:00:00Z', now)).toBe('Today');
    expect(dayLabel('2026-12-16T09:00:00Z', now)).toBe('Yesterday');
    expect(dayLabel('2026-11-22T09:00:00Z', now)).toBe('Sun 22 Nov');
    expect(dayLabel('2025-11-22T09:00:00Z', now)).toBe('22 Nov 2025');
    expect(whenLabel('2026-12-17T09:40:00Z', now)).toBe('9:40 AM');
    expect(whenLabel('2026-12-16T09:40:00Z', now)).toBe('Yesterday');
  });
});

describe('isMessageOnScreen', () => {
  it.each([
    ['/messages/c-1', '/messages/c-1', true],
    ['/messages/c-1', '/messages', true],
    ['/messages/c-1', '/messages/c-2', false],
    ['/messages/c-1', '/home', false],
    // Not about a message: the page doesn't show what's new.
    ['/consultations/bk-1', '/consultations/bk-1', false],
  ])('a link to %s on %s: %s', (link, pathname, isShown) => {
    expect(isMessageOnScreen(link, pathname)).toBe(isShown);
  });
});
