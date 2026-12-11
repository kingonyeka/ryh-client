import { ApiError } from '@/lib/api-client';

import { contactErrorMessage } from './contact-errors';

describe('contactErrorMessage', () => {
  it('asks to check the fields the API rejected', () => {
    const error = new ApiError(400, {
      code: 'validation_failed',
      errors: [{ field: 'email', message: 'Unknown domain' }],
    });
    expect(contactErrorMessage(error).title).toBe('Some details need another look');
  });

  it('explains rate limits and anything else in plain words', () => {
    expect(contactErrorMessage(new ApiError(429, { code: 'rate_limited' })).title).toBe(
      'Too many requests',
    );
    expect(contactErrorMessage(new Error('boom')).title).toBe('We couldn’t send your request');
  });
});
