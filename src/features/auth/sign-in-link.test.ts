import { linkSentToast, minutesUntilExpiry } from './sign-in-link';

const NOW = Date.parse('2026-12-01T10:00:00.000Z');

describe('minutesUntilExpiry', () => {
  it.each([
    ['2026-12-01T10:15:00.000Z', 15],
    ['2026-12-01T10:14:40.000Z', 15],
    ['2026-12-01T10:00:10.000Z', 1],
    ['not a date', 15],
  ])('is %p → %i minutes', (expiresAt, minutes) => {
    expect(minutesUntilExpiry(expiresAt, NOW)).toBe(minutes);
  });
});

describe('linkSentToast', () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: NOW });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('masks the email and says when the link expires', () => {
    expect(
      linkSentToast({
        email: 'test@example.com',
        expiresAt: '2026-12-01T10:15:00.000Z',
        resendAvailableAt: '2026-12-01T10:00:45.000Z',
      }),
    ).toEqual({
      title: 'Sign-in link sent',
      description: 'Check t•••@example.com. The link expires in 15 minutes.',
    });
  });

  it('uses "minute" for a single minute', () => {
    expect(
      linkSentToast({
        email: 'test@example.com',
        expiresAt: '2026-12-01T10:01:00.000Z',
        resendAvailableAt: '2026-12-01T10:00:45.000Z',
      }).description,
    ).toBe('Check t•••@example.com. The link expires in 1 minute.');
  });
});
