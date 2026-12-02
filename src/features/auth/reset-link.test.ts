import { ApiError } from '@/lib/api-client';

import { describeLinkTimes, formatLinkTime, getResetLinkProblem } from './reset-link';
import { apiError } from './test-data';

const UTC_EN = { locale: 'en-US', timeZone: 'UTC' };

describe('getResetLinkProblem', () => {
  it('reads the expired link details', () => {
    expect(
      getResetLinkProblem(
        apiError(410, 'reset_link_expired', {
          detail: 'Expired',
          email: 'test@example.com',
          sentAt: '2026-12-01T09:12:00.000Z',
          expiredAt: '2026-12-01T09:42:00.000Z',
        }),
      ),
    ).toEqual({
      kind: 'expired',
      email: 'test@example.com',
      sentAt: '2026-12-01T09:12:00.000Z',
      expiredAt: '2026-12-01T09:42:00.000Z',
    });
  });

  it('leaves out expired-link details the API did not send', () => {
    expect(
      getResetLinkProblem(new ApiError(410, { status: 410, code: 'reset_link_expired' })),
    ).toEqual({ kind: 'expired', email: undefined, sentAt: undefined, expiredAt: undefined });
  });

  it('spots a link that was never valid', () => {
    expect(getResetLinkProblem(apiError(400, 'link_invalid', { detail: 'Not valid' }))).toEqual({
      kind: 'invalid',
    });
  });

  it.each([
    ['another API error', apiError(400, 'validation_failed', { detail: 'Bad' })],
    ['an error with no details', apiError(500, 'internal_error')],
    ['a network failure', new TypeError('Failed to fetch')],
    ['no error', null],
  ])('is undefined for %s', (_case, error) => {
    expect(getResetLinkProblem(error)).toBeUndefined();
  });
});

describe('formatLinkTime', () => {
  it('shows the hour and minute in the given time zone', () => {
    expect(formatLinkTime('2026-12-01T09:12:00.000Z', UTC_EN)).toBe('9:12 AM');
    expect(formatLinkTime('2026-12-01T21:05:00.000Z', UTC_EN)).toBe('9:05 PM');
  });

  it('is undefined for a time it cannot read', () => {
    expect(formatLinkTime('not a time', UTC_EN)).toBeUndefined();
  });
});

describe('describeLinkTimes', () => {
  it('says when the link was sent and when it expired', () => {
    expect(describeLinkTimes('2026-12-01T09:12:00.000Z', '2026-12-01T09:42:00.000Z', UTC_EN)).toBe(
      'Sent at 9:12 AM · expired at 9:42 AM',
    );
  });

  it.each([
    [undefined, '2026-12-01T09:42:00.000Z'],
    ['2026-12-01T09:12:00.000Z', undefined],
    ['not a time', '2026-12-01T09:42:00.000Z'],
  ])('is undefined when a time is missing (%p, %p)', (sentAt, expiredAt) => {
    expect(describeLinkTimes(sentAt, expiredAt, UTC_EN)).toBeUndefined();
  });
});
