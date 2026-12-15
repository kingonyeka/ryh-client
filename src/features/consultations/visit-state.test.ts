import { makeMemberBooking } from './test-data';
import { canJoin, consultationHref, visitStatus } from './visit-state';

/** The test booking is Thu 26 Nov 2026, 15:30–16:00 UTC. */
const BEFORE = new Date('2026-11-20T12:00:00.000Z');
const DURING = new Date('2026-11-26T15:40:00.000Z');
const AFTER = new Date('2026-11-26T16:05:00.000Z');

describe('visitStatus', () => {
  it.each([
    ['cancelled', 'cancelled'],
    ['conflict', 'conflict'],
    ['held', 'unpaid'],
    ['expired', 'expired'],
  ] as const)('reads a %s booking as %s', (status, expected) => {
    expect(visitStatus(makeMemberBooking({ status, visit: null }), BEFORE)).toBe(expected);
  });

  it.each([
    ['scheduled', 'upcoming'],
    ['waiting', 'now'],
    ['admitted', 'now'],
    ['in_progress', 'now'],
    ['completed', 'completed'],
    ['no_show', 'no-show'],
    ['missed', 'missed'],
  ] as const)('reads a %s visit as %s', (state, expected) => {
    expect(visitStatus(makeMemberBooking({ visit: { state } }), BEFORE)).toBe(expected);
  });

  it('is not upcoming any more once its time is over', () => {
    expect(visitStatus(makeMemberBooking(), AFTER)).toBe('now');
  });
});

describe('canJoin', () => {
  it('opens 15 minutes before and closes at the end', () => {
    expect(canJoin(makeMemberBooking(), BEFORE)).toBe(false);
    expect(canJoin(makeMemberBooking(), new Date('2026-11-26T15:15:00.000Z'))).toBe(true);
    expect(canJoin(makeMemberBooking(), DURING)).toBe(true);
    expect(canJoin(makeMemberBooking(), AFTER)).toBe(false);
    expect(canJoin(makeMemberBooking({ visit: null }), DURING)).toBe(false);
  });
});

it('links to a consultation', () => {
  expect(consultationHref('a b')).toBe('/consultations/a%20b');
});
