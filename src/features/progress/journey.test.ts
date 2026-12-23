import {
  changeText,
  liveHint,
  loggedHeadline,
  milestoneDetail,
  milestoneStates,
  nextMilestoneLine,
  sinceLabel,
} from './journey';
import { NO_WEIGHT, weightEntries, weightSummary } from './test-data';

const NOW = new Date(2027, 0, 5, 9);
const ENTRIES = weightEntries(NOW);
const SUMMARY = weightSummary(NOW);

function entry(index: number) {
  const found = ENTRIES[index];
  if (!found) throw new Error(`no entry ${index}`);
  return found;
}

describe('weight journey copy', () => {
  it('marks milestones done, the next one, and the rest', () => {
    expect(milestoneStates(SUMMARY.milestones).map(({ state }) => state)).toEqual([
      'done',
      'done',
      'done',
      'next',
    ]);
    expect(milestoneStates(NO_WEIGHT.milestones).map(({ state }) => state)).toEqual([
      'next',
      'later',
      'later',
      'later',
    ]);
  });

  it('says when a milestone was reached or what is left', () => {
    const [first, , streak, ten] = SUMMARY.milestones;
    if (!first || !streak || !ten) throw new Error('missing milestones');

    expect(milestoneDetail(first, 'kg')).toMatch(/^\w{3} \d+ \w{3}$/);
    expect(milestoneDetail(streak, 'kg')).toBe('Logged every week');
    expect(milestoneDetail(ten, 'kg')).toBe('4.1 kg to go');
    expect(milestoneDetail({ ...ten, remainingKg: null }, 'kg')).toBe('Coming up');
    expect(milestoneDetail({ ...streak, achievedAt: null, remainingWeeks: 3 }, 'kg')).toBe(
      '3 weeks to go',
    );
    expect(milestoneDetail({ ...streak, achievedAt: null, remainingWeeks: 1 }, 'kg')).toBe(
      '1 week to go',
    );
  });

  it('puts the next milestone line at the weight it is reached at', () => {
    expect(nextMilestoneLine(SUMMARY)).toEqual({ title: '10% down', kg: 94.5 });
    expect(nextMilestoneLine(NO_WEIGHT)).toBeUndefined();
  });

  it('compares a typed weight with the last entry, gently', () => {
    const last = entry(0);
    expect(liveHint(97.9, last, 'kg')).toEqual({
      isDown: true,
      text: expect.stringMatching(/^0\.7 kg less than \w{3} \d+ \w{3} · nice and steady$/),
    });
    expect(liveHint(96.6, last, 'kg').text).not.toContain('steady');
    expect(liveHint(99, last, 'kg')).toEqual({
      isDown: false,
      text: expect.stringContaining('0.4 kg more than'),
    });
    expect(liveHint(98.6, last, 'kg').text).toMatch(/^Same as /);
  });

  it('headlines the Logged page from the entry and the one before', () => {
    expect(loggedHeadline(entry(0), entry(1), 'kg')).toMatch(/^Logged — 1\.0 kg down since \w{3}$/);
    expect(loggedHeadline({ ...entry(0), changeKg: 0.5 }, entry(1), 'kg')).toMatch(/0\.5 kg up/);
    expect(loggedHeadline({ ...entry(0), changeKg: 0 }, entry(1), 'kg')).toMatch(/the same as/);
    expect(loggedHeadline(entry(7), undefined, 'kg')).toBe('Logged — your first weigh-in');
  });

  it('names the day before by weekday within a week, else with its date', () => {
    expect(sinceLabel('2027-01-04T07:35:00Z', '2027-01-05T07:35:00Z')).toMatch(/^\w{3}$/);
    expect(sinceLabel('2026-12-21T07:35:00Z', '2027-01-05T07:35:00Z')).toMatch(/^\w{3} \d+ \w{3}$/);
  });

  it('writes the change column', () => {
    expect(changeText(entry(0), 'kg')).toBe('−1.0 kg');
    expect(changeText(entry(7), 'kg')).toBeUndefined();
  });
});
