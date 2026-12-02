import { describeSignupError, getFieldErrors, isErrorCode, SIGNUP_ERROR } from './signup-errors';
import { apiError } from './test-data';

describe('describeSignupError', () => {
  it('offers log in when the email or phone already has an account', () => {
    expect(
      describeSignupError(
        apiError(409, 'email_already_registered', { detail: 'That email has an account' }),
      ),
    ).toEqual({ title: 'That email has an account', action: 'login' });
    expect(
      describeSignupError(apiError(409, 'phone_already_registered', { detail: 'In use' })),
    ).toMatchObject({
      action: 'login',
    });
  });

  it('offers to start again when the sign-up has expired', () => {
    expect(
      describeSignupError(
        apiError(401, 'registration_token_invalid', { detail: 'This sign-up has expired' }),
      ),
    ).toEqual({
      title: 'This sign-up has expired',
      body: 'Please start sign-up again.',
      action: 'restart',
    });
  });

  it('tells the user to get a new code after too many attempts', () => {
    expect(
      describeSignupError(apiError(429, 'too_many_attempts', { detail: 'Too many tries' })),
    ).toEqual({
      title: 'Too many tries',
      body: 'Request a new code to try again.',
    });
  });

  it("shows the API's own message for other client errors", () => {
    expect(
      describeSignupError(apiError(429, 'resend_too_soon', { detail: 'Wait 20 seconds' })),
    ).toEqual({
      title: 'Wait 20 seconds',
    });
  });

  it('never shows raw errors: network failures, server errors and missing details get generic text', () => {
    const generic = {
      title: 'Something went wrong',
      body: 'Please check your connection and try again.',
    };
    expect(describeSignupError(new TypeError('Failed to fetch'))).toEqual(generic);
    expect(
      describeSignupError(apiError(500, 'internal_error', { detail: 'stack trace…' })),
    ).toEqual(generic);
    expect(describeSignupError(apiError(400, 'invalid_json'))).toEqual(generic);
  });

  it("asks the user to wait out the gateway's rate limit, without its message", () => {
    expect(
      describeSignupError(apiError(429, 'rate_limited', { detail: 'API rate limit exceeded' })),
    ).toEqual({ title: 'Too many attempts', body: 'Please wait a moment and try again.' });
  });
});

describe('getFieldErrors', () => {
  it('maps validation_failed errors by field', () => {
    const error = apiError(400, 'validation_failed', {
      errors: [
        { field: 'email', message: 'Enter a valid email address' },
        { field: 'phone', message: 'Enter your mobile number with the country code' },
      ],
    });

    expect(getFieldErrors(error)).toEqual({
      email: 'Enter a valid email address',
      phone: 'Enter your mobile number with the country code',
    });
  });

  it('is empty for other errors', () => {
    expect(getFieldErrors(apiError(409, 'email_already_registered'))).toEqual({});
    expect(getFieldErrors(apiError(400, 'validation_failed'))).toEqual({});
    expect(getFieldErrors(new Error('nope'))).toEqual({});
  });
});

describe('isErrorCode', () => {
  it('matches API error codes only', () => {
    expect(isErrorCode(apiError(400, 'code_invalid'), SIGNUP_ERROR.codeInvalid)).toBe(true);
    expect(isErrorCode(apiError(400, 'code_invalid'), SIGNUP_ERROR.tooManyAttempts)).toBe(false);
    expect(isErrorCode(new Error('code_invalid'), SIGNUP_ERROR.codeInvalid)).toBe(false);
  });
});
