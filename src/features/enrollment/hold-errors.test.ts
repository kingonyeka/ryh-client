import { ApiError } from '@/lib/api-client';

import { holdErrorMessage } from './hold-errors';

describe('holdErrorMessage', () => {
  it.each([
    ['cohort_full', 'That cohort just filled up. The next start date is shown now'],
    ['signups_closed', "isn't taking sign-ups any more"],
    ['already_enrolled', "You're already in that cohort"],
    ['signups_not_open', "Sign-ups for that date aren't open yet"],
    ['waitlist_priority', 'People on the waitlist join first'],
  ])('explains %s', (code, words) => {
    expect(holdErrorMessage(new ApiError(409, { code }))).toContain(words);
  });

  it('says when sign-ups open, if the API says', () => {
    expect(
      holdErrorMessage(
        new ApiError(409, { code: 'signups_not_open', signupsOpenAt: '2027-03-01T19:00:00.000Z' }),
      ),
    ).toMatch(/^Sign-ups for that date open Mon, Mar 1 · /);
    expect(
      holdErrorMessage(
        new ApiError(409, {
          code: 'waitlist_priority',
          opensToEveryoneAt: '2027-03-03T19:00:00.000Z',
        }),
      ),
    ).toMatch(/Sign-ups open to everyone Wed, Mar 3 · /);
  });

  it('falls back to plain words', () => {
    expect(holdErrorMessage(new TypeError('Failed to fetch'))).toMatch(/^We couldn't hold/);
  });
});
