import { screeningStatus } from './screening';
import { makeScreeningAnswer } from './test-data';

const NOW = new Date('2026-12-14T12:00:00.000Z');
const daysAgo = (days: number) => new Date(NOW.getTime() - days * 86_400_000).toISOString();

describe('screeningStatus', () => {
  it('asks the questions when they were never answered', () => {
    expect(screeningStatus(null, NOW)).toBe('missing');
  });

  it('lets a recent pass hold a place', () => {
    expect(screeningStatus(makeScreeningAnswer({ answeredAt: daysAgo(89) }), NOW)).toBe('passed');
  });

  it('sends a recent "yes" to a consultation first', () => {
    const answer = makeScreeningAnswer({
      eligible: false,
      reasons: ['recentSurgery'],
      answeredAt: daysAgo(10),
      validUntil: null,
    });
    expect(screeningStatus(answer, NOW)).toBe('not_eligible');
  });

  it('asks again once an answer is 90 days old, pass or not', () => {
    expect(screeningStatus(makeScreeningAnswer({ answeredAt: daysAgo(90) }), NOW)).toBe('missing');
    expect(
      screeningStatus(
        makeScreeningAnswer({ eligible: false, answeredAt: daysAgo(120), validUntil: null }),
        NOW,
      ),
    ).toBe('missing');
  });
});
