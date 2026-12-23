import {
  DATE_CHOICES,
  dateKey,
  dateOptions,
  roundedNow,
  timeKey,
  timeOptions,
  toTakenAt,
} from './entry-time';

// Tuesday 5 January 2027, 7:43 AM in the browser's own zone.
const NOW = new Date(2027, 0, 5, 7, 43);

describe('entry date and time', () => {
  it('offers today and the 13 days before, newest first', () => {
    const options = dateOptions(NOW);

    expect(options).toHaveLength(DATE_CHOICES);
    expect(options[0]).toEqual({ value: '2027-01-05', label: 'Today · Tue 5 Jan' });
    expect(options[1]).toEqual({ value: '2027-01-04', label: 'Yesterday · Mon 4 Jan' });
    expect(options[2]).toEqual({ value: '2027-01-03', label: 'Sun 3 Jan' });
  });

  it("keeps an older entry's own day when editing it", () => {
    const options = dateOptions(NOW, new Date(2026, 10, 26, 10, 30));

    expect(options.at(-1)).toEqual({ value: '2026-11-26', label: 'Thu 26 Nov' });
    expect(dateOptions(NOW, new Date(2027, 0, 4))).toHaveLength(DATE_CHOICES);
  });

  it('offers every 5 minutes, stopping at now today', () => {
    const today = timeOptions('2027-01-05', NOW);
    expect(today[0]).toEqual({ value: '00:00', label: '12:00 AM' });
    expect(today.at(-1)).toEqual({ value: '07:40', label: '7:40 AM' });

    const yesterday = timeOptions('2027-01-04', NOW);
    expect(yesterday).toHaveLength(24 * 12);
    expect(yesterday.at(-1)?.label).toBe('11:55 PM');
  });

  it("keeps an entry's time that's off the 5-minute steps", () => {
    const options = timeOptions('2027-01-04', NOW, '07:37');
    expect(options.map((option) => option.value)).toContain('07:37');
  });

  it('turns a picked day and time into a moment, and back', () => {
    const at = toTakenAt('2027-01-04', '07:35');
    expect(at).toEqual(new Date(2027, 0, 4, 7, 35));
    expect(dateKey(at)).toBe('2027-01-04');
    expect(timeKey(at)).toBe('07:35');
    expect(roundedNow(NOW)).toEqual(new Date(2027, 0, 5, 7, 40));
  });
});
