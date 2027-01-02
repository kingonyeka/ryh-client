import type { AvailabilityDay } from './schemas';
import {
  addDays,
  daysBetween,
  firstOpenDay,
  groupByPeriod,
  timeZoneOptions,
  zoneHint,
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
  it("puts the viewer's zone first and marks it, and marks Dr. Dieter's", () => {
    expect(timeZoneOptions('Asia/Kolkata')[0]).toEqual({
      value: 'Asia/Kolkata',
      label: 'Kolkata · your time',
    });
    const lagos = timeZoneOptions('Africa/Lagos');
    expect(lagos[0]).toEqual({ value: 'Africa/Lagos', label: 'Lagos (WAT) · your time' });
    expect(lagos).toHaveLength(6);
    expect(lagos.find((zone) => zone.value === 'America/Chicago')?.label).toBe(
      "Central Time (CT) · Dr. Dieter's time",
    );
    expect(timeZoneOptions('America/Chicago')[0]?.label).toBe(
      "Central Time (CT) · your time, Dr. Dieter's time",
    );
    expect(timeZoneOptions(undefined)).toHaveLength(6);
  });
});

describe('zoneHint', () => {
  const winter = new Date('2027-01-02T13:00:00Z');

  it("says which zone the times are in and how far that is from Dr. Dieter's", () => {
    expect(zoneHint('Africa/Lagos', winter)).toBe(
      'Times are in Lagos (WAT). Dr. Dieter is on Central Time (CT), 7 hours behind.',
    );
    expect(zoneHint('America/Denver', winter)).toBe(
      'Times are in Mountain Time (MT). Dr. Dieter is on Central Time (CT), 1 hour ahead.',
    );
    expect(zoneHint('America/Chicago', winter)).toBe(
      "Times are in Dr. Dieter's time, Central Time (CT).",
    );
    expect(zoneHint('America/Mexico_City', winter)).toBe(
      "Times are in Mexico City. That's the same as Dr. Dieter's time (CT).",
    );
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
