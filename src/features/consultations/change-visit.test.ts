import {
  bookAgainHref,
  cancelReasonText,
  cancelState,
  confirmHref,
  readTime,
  readZone,
  rescheduleHref,
  rescheduleState,
  slotTypeOf,
} from './change-visit';
import { makeMemberBooking } from './test-data';

// The visit is on Thu 26 Nov 2026 at 15:30 UTC; it can be changed until a day before.
const EARLY = new Date('2026-11-20T12:00:00Z');
const LAST_DAY = new Date('2026-11-25T18:00:00Z');
const AFTER = new Date('2026-11-27T12:00:00Z');

const params = (query: string) => new URLSearchParams(query);

describe('what can still be changed', () => {
  it('is open until 24 hours before', () => {
    expect(rescheduleState(makeMemberBooking(), EARLY)).toBe('open');
    expect(cancelState(makeMemberBooking(), EARLY)).toBe('open');
  });

  it('closes at 24 hours, even when the booking was loaded before that', () => {
    expect(rescheduleState(makeMemberBooking(), LAST_DAY)).toBe('too-late');
    expect(cancelState(makeMemberBooking(), LAST_DAY)).toBe('too-late');
  });

  it('can still be cancelled after two moves', () => {
    const movedTwice = makeMemberBooking({ visit: { canReschedule: false } });
    expect(rescheduleState(movedTwice, EARLY)).toBe('no-moves-left');
    expect(cancelState(movedTwice, EARLY)).toBe('open');
  });

  it('has no limit when Dr. Dieter asked for a new time', () => {
    const locked = makeMemberBooking({ visit: { rebookRequested: true } });
    expect(rescheduleState(locked, LAST_DAY)).toBe('open');
    expect(cancelState(locked, LAST_DAY)).toBe('open');
  });

  it('is closed once it started, is over or was cancelled', () => {
    expect(cancelState(makeMemberBooking({ visit: { state: 'waiting' } }), LAST_DAY)).toBe(
      'closed',
    );
    expect(cancelState(makeMemberBooking(), AFTER)).toBe('closed');
    expect(rescheduleState(makeMemberBooking({ status: 'cancelled', visit: null }), EARLY)).toBe(
      'closed',
    );
  });
});

describe('the URL between steps', () => {
  it('carries the time, and the zone only when there is one', () => {
    const startsAt = '2026-12-11T19:00:00.000Z';
    expect(confirmHref('bk 1', { startsAt, zone: undefined })).toBe(
      '/consultations/bk%201/reschedule/confirm?startsAt=2026-12-11T19%3A00%3A00.000Z',
    );
    expect(rescheduleHref('bk-1', { zone: 'Africa/Lagos' })).toBe(
      '/consultations/bk-1/reschedule?zone=Africa%2FLagos',
    );
    expect(rescheduleHref('bk-1')).toBe('/consultations/bk-1/reschedule');
  });

  it('ignores a time or a zone that is not one', () => {
    expect(readTime(params('startsAt=2026-12-11T19:00:00Z'), 'startsAt')).toBe(
      '2026-12-11T19:00:00.000Z',
    );
    expect(readTime(params('startsAt=soon'), 'startsAt')).toBeUndefined();
    expect(readZone(params('zone=Africa/Lagos'))).toBe('Africa/Lagos');
    expect(readZone(params('zone=Mars/Base'))).toBeUndefined();
    expect(readZone(params(''))).toBeUndefined();
  });
});

describe('the visit type', () => {
  const ofType = (key: string) =>
    makeMemberBooking({ visitType: { key, name: key, shortName: key, minutes: 20 } });

  it('offers a follow-up the fit times, as the API has no list for it', () => {
    expect(slotTypeOf(ofType('follow_up'))).toBe('fit');
    expect(slotTypeOf(ofType('strategy'))).toBe('strategy');
  });

  it('books the same consultation again', () => {
    expect(bookAgainHref(ofType('strategy'))).toBe('/book?only=consultations&option=strategy');
  });
});

describe('cancelReasonText', () => {
  it('joins the reason and the note into the one text the API takes', () => {
    expect(cancelReasonText('Other', '  I am away ')).toBe('Other: I am away');
    expect(cancelReasonText('Feeling unwell', '')).toBe('Feeling unwell');
    expect(cancelReasonText(undefined, 'I am away')).toBe('I am away');
  });

  it('sends nothing when there is nothing the API would accept', () => {
    expect(cancelReasonText(undefined, ' ')).toBeUndefined();
    expect(cancelReasonText(undefined, 'x')).toBeUndefined();
  });
});
