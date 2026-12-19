import { screeningStatus } from './screening';
import { makeScreeningAnswer } from './test-data';

describe('screeningStatus', () => {
  it('asks the questions when they were never answered', () => {
    expect(screeningStatus(null)).toBe('missing');
  });

  it('goes on once answered, however long ago', () => {
    expect(screeningStatus(makeScreeningAnswer({ answeredAt: '2025-01-01T00:00:00.000Z' }))).toBe(
      'passed',
    );
  });

  it('lets a "yes" go on too: it never stops anyone', () => {
    const answer = makeScreeningAnswer({
      answers: { under18: false, eatingDisorder: false, recentSurgery: true },
      flags: ['recentSurgery'],
    });
    expect(screeningStatus(answer)).toBe('passed');
  });
});
