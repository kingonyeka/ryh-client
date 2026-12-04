import { ApiError } from '@/lib/api-client';

import { ContactUnavailableError } from './api';
import { contactErrorMessage } from './contact-errors';

describe('contactErrorMessage', () => {
  it('points to email and phone while there is no endpoint', () => {
    expect(contactErrorMessage(new ContactUnavailableError())).toEqual({
      title: 'We can’t send messages from the website yet',
      body: 'Please email hello@reclaim.example or call (817) 555-0100. We reply within one working day.',
    });
  });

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
