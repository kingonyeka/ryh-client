import { reminderIcs } from './reminder';

describe('reminderIcs', () => {
  it('makes one half-hour event when sign-ups open', () => {
    const text = reminderIcs(
      '2027-03-15T13:00:00.000Z',
      '12-Week Metabolic Reset',
      new Date('2026-12-18T10:00:00.000Z'),
    );

    expect(text.split('\r\n')).toEqual(
      expect.arrayContaining([
        'BEGIN:VCALENDAR',
        'DTSTAMP:20261218T100000Z',
        'DTSTART:20270315T130000Z',
        'DTEND:20270315T133000Z',
        'SUMMARY:Sign-ups open: 12-Week Metabolic Reset',
        'END:VCALENDAR',
      ]),
    );
  });
});
