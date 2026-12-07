import { describeGoogleError, isGoogleSwitchedOff } from './google-errors';
import { apiError } from './test-data';

describe('describeGoogleError', () => {
  it.each([
    ['provider_token_invalid', 'Google sign-in didn’t work'],
    ['email_not_verified_by_provider', 'Your Google email isn’t verified'],
    ['sign_in_conflict', 'That didn’t go through'],
    ['account_disabled', 'This account is disabled'],
  ])('explains %s', (code, title) => {
    expect(describeGoogleError(apiError(400, code)).title).toBe(title);
  });

  it('falls back to a general message for anything else', () => {
    expect(describeGoogleError(new TypeError('Failed to fetch')).title).toBe(
      'Something went wrong',
    );
  });

  it('knows when Google is switched off on the server', () => {
    expect(isGoogleSwitchedOff(apiError(503, 'provider_not_configured'))).toBe(true);
    expect(isGoogleSwitchedOff(apiError(503, 'provider_unavailable'))).toBe(false);
  });
});
