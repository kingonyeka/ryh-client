import {
  countdownParts,
  dayPhrase,
  formatDay,
  formatDayAndMonth,
  formatTime,
  formatTimeRange,
  formatToday,
  formatWait,
  greeting,
  minutesUntil,
} from './format';

const ET = 'America/New_York';

describe('formatToday', () => {
  it('writes the weekday, day and month as D·00 does', () => {
    expect(formatToday(new Date('2026-11-28T09:00:00Z'), { timeZone: 'UTC' })).toBe(
      'Saturday, 28 November',
    );
  });

  it("uses the member's time zone for the day", () => {
    // 11pm UTC on the 28th is already the 29th in Lagos (UTC+1).
    expect(formatToday(new Date('2026-11-28T23:30:00Z'), { timeZone: 'Africa/Lagos' })).toBe(
      'Sunday, 29 November',
    );
  });
});

describe('days and times', () => {
  it('writes days and times as the frames do, with the zone', () => {
    expect(formatDay('2026-11-26T15:30:00Z', ET)).toBe('Thu 26 Nov');
    expect(formatDayAndMonth('2027-01-17T10:00:00Z', ET)).toBe('17 Jan');
    expect(formatTime('2026-11-26T15:30:00Z', ET)).toBe('10:30 AM ET');
  });

  it('says AM or PM twice only when a class crosses noon', () => {
    expect(formatTimeRange('2027-01-27T00:00:00Z', '2027-01-27T01:00:00Z', ET)).toBe(
      '7:00–8:00 PM ET',
    );
    expect(formatTimeRange('2027-01-26T16:30:00Z', '2027-01-26T17:30:00Z', ET)).toBe(
      '11:30 AM–12:30 PM ET',
    );
  });

  it('names a day by how far off it is, counting midnights in the zone', () => {
    const now = new Date('2026-11-24T03:00:00Z'); // Mon 23 Nov, 10 PM ET
    expect(dayPhrase('2026-11-24T04:30:00Z', now, ET)).toBe('today');
    expect(dayPhrase('2026-11-24T15:00:00Z', now, ET)).toBe('tomorrow');
    expect(dayPhrase('2026-11-26T15:30:00Z', now, ET)).toBe('on Thursday');
    expect(dayPhrase('2026-11-30T15:30:00Z', now, ET)).toBe('on Mon 30 Nov');
  });

  it('greets by the hour in the zone', () => {
    expect(greeting(new Date('2026-11-24T05:00:00Z'), ET)).toBe('Good morning');
    expect(greeting(new Date('2026-11-24T17:00:00Z'), ET)).toBe('Good afternoon');
    expect(greeting(new Date('2026-11-24T22:00:00Z'), ET)).toBe('Good evening');
  });
});

describe('waits', () => {
  const now = new Date('2026-11-23T01:08:00Z');

  it('splits the time left into days, hours and minutes', () => {
    expect(countdownParts('2026-11-26T15:30:00Z', now)).toEqual({
      days: 3,
      hours: 14,
      minutes: 22,
    });
  });

  it('stops at zero', () => {
    expect(minutesUntil('2026-11-22T00:00:00Z', now)).toBe(0);
    expect(countdownParts('2026-11-22T00:00:00Z', now)).toEqual({ days: 0, hours: 0, minutes: 0 });
  });

  it('writes a short wait', () => {
    expect(formatWait('2026-11-23T01:16:00Z', now)).toBe('8 min');
    expect(formatWait('2026-11-23T03:08:00Z', now)).toBe('2h');
    expect(formatWait('2026-11-23T03:22:00Z', now)).toBe('2h 14m');
  });
});
