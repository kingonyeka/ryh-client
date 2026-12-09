import type { AvailabilityDay } from './schemas';
import {
  addDays,
  daysBetween,
  firstOpenDay,
  groupByPeriod,
  timeZoneOptions,
  todayIn,
  weekLabel,
  weekdayName,
} from './time';

const slot = (label: string, period: string, available = true) => ({
  startsAt: `2026-11-24T${label}`,
  label,
  period,
  available,
});

describe('dates', () => {
  it('reads today in a zone', () => {
    const lateEvening = new Date('2026-11-25T03:00:00Z');
    expect(todayIn('America/New_York', lateEvening)).toBe('2026-11-24');
    expect(todayIn('Africa/Lagos', lateEvening)).toBe('2026-11-25');
  });

  it('adds and counts days', () => {
    expect(addDays('2026-11-30', 7)).toBe('2026-12-07');
    expect(addDays('2026-11-23', -7)).toBe('2026-11-16');
    expect(daysBetween('2026-11-23', '2027-01-22')).toBe(60);
  });

  it('labels a week and a weekday', () => {
    expect(weekLabel('2026-11-23', '2026-11-29')).toBe('November 23 – 29, 2026');
    expect(weekLabel('2026-11-30', '2026-12-06')).toBe('November 30 – December 6, 2026');
    expect(weekdayName('2026-11-24')).toBe('Tuesday');
  });
});

describe('timeZoneOptions', () => {
  it("adds the viewer's own zone first when it isn't listed", () => {
    expect(timeZoneOptions('Asia/Kolkata')[0]).toEqual({
      value: 'Asia/Kolkata',
      label: 'Kolkata (your time)',
    });
    expect(timeZoneOptions('America/New_York')[0]?.label).toBe('Eastern Time (ET)');
    expect(timeZoneOptions(undefined)).toHaveLength(6);
  });
});

describe('slots', () => {
  const tuesday: AvailabilityDay = {
    date: '2026-11-24',
    weekday: 'Tue',
    open: 3,
    closed: false,
    slots: [slot('9:00', 'morning'), slot('13:00', 'afternoon', false), slot('18:00', 'evening')],
  };

  it('groups a day by morning, afternoon and evening', () => {
    expect(groupByPeriod(tuesday).map((group) => [group.title, group.slots.length])).toEqual([
      ['Tuesday morning', 1],
      ['Tuesday afternoon', 1],
      ['Tuesday evening', 1],
    ]);
    expect(groupByPeriod({ ...tuesday, slots: [slot('9:00', 'morning')] })).toHaveLength(1);
  });

  it('starts on the first day with free times', () => {
    const closed = { ...tuesday, date: '2026-11-23', open: 0, closed: true, slots: [] };
    expect(firstOpenDay([closed, tuesday])).toBe('2026-11-24');
    expect(firstOpenDay([closed])).toBe('2026-11-23');
    expect(firstOpenDay([])).toBeUndefined();
  });
});
