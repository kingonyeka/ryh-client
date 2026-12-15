import {
  dayOf,
  groupByDay,
  longDay,
  parseDay,
  parseView,
  periodLabel,
  startOfWeek,
  step,
  weekOf,
  weeksOfMonth,
} from './days';
import type { CalendarEvent } from './events';

describe('calendar days', () => {
  it('reads the view and the day from the URL, ignoring anything else', () => {
    expect(parseView('week')).toBe('week');
    expect(parseView('year')).toBe('month');
    expect(parseView(null)).toBe('month');
    expect(parseDay('2027-01-26')).toBe('2027-01-26');
    for (const bad of [null, '', 'tomorrow', '2027-13-01', '2027-02-31', '2027-1-2']) {
      expect(parseDay(bad)).toBeUndefined();
    }
  });

  it("uses the viewer's own day for a moment", () => {
    const lateEvening = '2027-01-27T01:00:00.000Z';
    expect(dayOf(lateEvening, 'America/New_York')).toBe('2027-01-26');
    expect(dayOf(lateEvening, 'Africa/Lagos')).toBe('2027-01-27');
  });

  it('starts weeks on Monday', () => {
    expect(startOfWeek('2027-01-25')).toBe('2027-01-25');
    expect(startOfWeek('2027-01-31')).toBe('2027-01-25');
    expect(weekOf('2027-02-01')).toEqual([
      '2027-02-01',
      '2027-02-02',
      '2027-02-03',
      '2027-02-04',
      '2027-02-05',
      '2027-02-06',
      '2027-02-07',
    ]);
  });

  it('covers a month in whole weeks (MT·04: January 2027)', () => {
    const weeks = weeksOfMonth('2027-01-26');
    expect(weeks).toHaveLength(5);
    expect(weeks[0]?.[0]).toBe('2026-12-28');
    expect(weeks.at(-1)?.at(-1)).toBe('2027-01-31');
    // Six weeks, and exactly four.
    expect(weeksOfMonth('2027-05-01')).toHaveLength(6);
    expect(weeksOfMonth('2027-02-10')).toHaveLength(4);
  });

  it('steps by week or by month, without skipping a short month', () => {
    expect(step('week', '2027-01-26', 1)).toBe('2027-02-02');
    expect(step('week', '2027-01-26', -1)).toBe('2027-01-19');
    expect(step('month', '2027-01-31', 1)).toBe('2027-02-01');
    expect(step('list', '2027-01-31', -1)).toBe('2026-12-01');
  });

  it('names the period and the day', () => {
    expect(periodLabel('month', '2027-01-26')).toBe('January 2027');
    expect(periodLabel('week', '2027-01-26')).toBe('25 – 31 January 2027');
    expect(periodLabel('week', '2026-12-30')).toBe('28 December – 3 January 2027');
    expect(longDay('2027-01-26')).toBe('Tuesday, 26 January');
  });

  it('puts each event on its day', () => {
    const event = (id: string, startsAt: string): CalendarEvent => ({
      id,
      kind: 'quiz',
      startsAt,
      title: id,
      shortTitle: id,
      detail: '',
    });
    const byDay = groupByDay(
      [
        event('a', '2027-01-26T14:00:00.000Z'),
        event('b', '2027-01-27T01:00:00.000Z'),
        event('c', '2027-01-28T12:00:00.000Z'),
      ],
      'America/New_York',
    );
    expect([...byDay.keys()]).toEqual(['2027-01-26', '2027-01-28']);
    expect(byDay.get('2027-01-26')?.map(({ id }) => id)).toEqual(['a', 'b']);
  });
});
