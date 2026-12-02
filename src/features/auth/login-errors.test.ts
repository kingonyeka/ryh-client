import { ApiError } from '@/lib/api-client';

import { describeLoginError } from './login-errors';
import { apiError } from './test-data';

describe('describeLoginError', () => {
  it('counts down the tries left for a wrong password and marks the password field', () => {
    expect(
      describeLoginError(
        apiError(401, 'invalid_password', {
          detail: "That password doesn't match",
          attemptsRemaining: 2,
        }),
      ),
    ).toEqual({
      title: "That password doesn't match",
      body: 'Check it and try again, or reset it. 2 tries left before we pause log-in for 15 minutes.',
      passwordError: 'Incorrect password.',
    });
  });

  it('says "1 try" for the last attempt and leaves the count out when unknown', () => {
    expect(
      describeLoginError(apiError(401, 'invalid_password', { detail: 'No', attemptsRemaining: 1 }))
        .body,
    ).toContain('1 try left');
    expect(describeLoginError(apiError(401, 'invalid_password', { detail: 'No' })).body).toBe(
      'Check it and try again, or reset it.',
    );
  });

  it('names the masked email and offers sign-up when there is no account', () => {
    expect(
      describeLoginError(
        apiError(404, 'account_not_found', {
          detail: "We couldn't find that account",
          maskedEmail: 't•••@example.com',
        }),
      ),
    ).toEqual({
      title: "We couldn't find that account",
      body: 'No account uses t•••@example.com. Check the spelling, or create an account in under a minute.',
      canCreateAccount: true,
    });
    expect(
      describeLoginError(apiError(404, 'account_not_found', { detail: 'Not found' })).body,
    ).toContain('No account uses that email address.');
  });

  it('tells a locked account how long to wait', () => {
    const locked = (retryAfterSeconds?: number) =>
      describeLoginError(
        apiError(423, 'account_locked', { detail: 'Log-in paused', retryAfterSeconds }),
      ).body;

    expect(locked(900)).toBe('Try again in 15 minutes, or reset your password.');
    expect(locked(30)).toBe('Try again in 1 minute, or reset your password.');
    expect(locked()).toBe('Try again in a few minutes, or reset your password.');
  });

  it('points Google/Apple-only and disabled accounts to their next step', () => {
    expect(
      describeLoginError(apiError(401, 'password_not_set', { detail: 'No password yet' })).body,
    ).toContain('Continue with one of those');
    expect(
      describeLoginError(apiError(403, 'account_disabled', { detail: 'Account disabled' })).body,
    ).toBe('Please contact support for help with your account.');
  });

  it('says how long to wait before asking for another link', () => {
    const tooSoon = (retryAfterSeconds?: number) =>
      describeLoginError(
        apiError(429, 'resend_too_soon', { detail: 'Please wait', retryAfterSeconds }),
      ).body;

    expect(tooSoon(30)).toBe('You can ask for another link in 30 seconds.');
    expect(tooSoon(0.4)).toBe('You can ask for another link in 1 second.');
    expect(tooSoon()).toBe('You can ask for another link in a moment.');
  });

  it('shows other API messages as they are', () => {
    expect(describeLoginError(apiError(400, 'invalid_json', { detail: 'Bad request' }))).toEqual({
      title: 'Bad request',
    });
  });

  it.each([
    ['a network failure', new TypeError('Failed to fetch')],
    ['a server error', apiError(500, 'internal_error', { detail: 'Stack trace…' })],
    ['an error without detail', new ApiError(401, { status: 401, code: 'invalid_password' })],
  ])('shows friendly text for %s', (_case, error) => {
    expect(describeLoginError(error)).toEqual({
      title: 'Something went wrong',
      body: 'Please check your connection and try again.',
    });
  });

  it("asks the user to wait out the gateway's rate limit, without its message", () => {
    expect(
      describeLoginError(
        apiError(429, 'rate_limited', { detail: 'API rate limit exceeded', retryAfterSeconds: 20 }),
      ),
    ).toEqual({ title: 'Too many attempts', body: 'Please wait 20 seconds and try again.' });
  });
});
