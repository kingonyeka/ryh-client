import { ApiError, RATE_LIMITED } from './api-client';
import { describeRateLimit, secondsToWait } from './rate-limit';

describe('secondsToWait', () => {
  it('rounds up to whole seconds and says "1 second" for one', () => {
    expect(secondsToWait(41.2)).toBe('42 seconds');
    expect(secondsToWait(0.4)).toBe('1 second');
  });

  it('says "a moment" when the wait is unknown', () => {
    expect(secondsToWait(undefined)).toBe('a moment');
  });
});

describe('describeRateLimit', () => {
  it('asks the user to wait, without the gateway message', () => {
    const error = new ApiError(429, {
      code: RATE_LIMITED,
      detail: 'API rate limit exceeded',
      retryAfterSeconds: 30,
    });

    expect(describeRateLimit(error)).toEqual({
      title: 'Too many attempts',
      body: 'Please wait 30 seconds and try again.',
    });
  });

  it('ignores other errors', () => {
    expect(describeRateLimit(new ApiError(429, { code: 'resend_too_soon' }))).toBeUndefined();
    expect(describeRateLimit(new Error('offline'))).toBeUndefined();
  });
});
