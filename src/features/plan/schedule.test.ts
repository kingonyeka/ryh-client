import { makePlanItem } from './test-data';
import {
  daysFor,
  formatReminder,
  frequencyOf,
  lengthOf,
  lengthOptions,
  NEXT_VISIT,
  reminderOptions,
  scheduleLine,
  untilFor,
} from './schedule';

describe('plan schedule', () => {
  it('names the days as a choice and sends them in week order', () => {
    expect(frequencyOf([7, 6, 5, 4, 3, 2, 1])).toBe('every_day');
    expect(frequencyOf([1, 2, 3, 4, 5])).toBe('weekdays');
    expect(frequencyOf([1, 3])).toBe('pick');
    expect(daysFor('every_day', [])).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(daysFor('weekdays', [6])).toEqual([1, 2, 3, 4, 5]);
    expect(daysFor('pick', [5, 1, 3])).toEqual([1, 3, 5]);
  });

  it('offers a reminder every half hour from 5 AM to 10 PM, or none', () => {
    const options = reminderOptions();
    expect(options[0]).toEqual({ value: '', label: 'No reminder' });
    expect(options[1]).toEqual({ value: '05:00', label: '5:00 AM' });
    expect(options.at(-1)).toEqual({ value: '22:00', label: '10:00 PM' });
    expect(options).toHaveLength(36);
    expect(formatReminder('12:30')).toBe('12:30 PM');
    expect(formatReminder('00:00')).toBe('12:00 AM');
  });

  it('suggests a length, twice that, and the next visit when one is booked', () => {
    expect(lengthOptions(2, false).map((option) => option.label)).toEqual([
      '2 weeks · suggested',
      '4 weeks',
    ]);
    expect(lengthOptions(2, true).at(-1)).toEqual({
      value: NEXT_VISIT,
      label: 'Until my next visit',
    });
    expect(untilFor('2', '2026-12-24')).toBe('2027-01-07');
    expect(untilFor(NEXT_VISIT, '2026-12-24')).toBe(NEXT_VISIT);
  });

  it('works out which length gave a saved schedule', () => {
    const options = lengthOptions(2, true);
    expect(lengthOf(makePlanItem({ until: '2027-01-21' }), options)).toBe('4');
    expect(lengthOf(makePlanItem({ until: '2027-01-14' }), options)).toBe('2');
  });

  it('reads a schedule as one line', () => {
    expect(scheduleLine(makePlanItem())).toBe('Daily · 7:00 AM · until Thu 7 Jan');
    expect(scheduleLine(makePlanItem({ days: [1, 2, 3, 4, 5], remindAt: null, until: null }))).toBe(
      'Weekdays',
    );
    expect(scheduleLine(makePlanItem({ days: [2, 5], remindAt: '18:30' }))).toBe(
      'Tue, Fri · 6:30 PM · until Thu 7 Jan',
    );
  });
});
