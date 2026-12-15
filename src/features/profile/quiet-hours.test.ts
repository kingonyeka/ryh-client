import { zoneName } from '@/lib/time-zone';

import { formatQuietHours } from './quiet-hours';

const QUIET_HOURS = { enabled: true, start: '21:00', end: '07:00' };

describe('formatQuietHours', () => {
  it('shows wall-clock times with the zone', () => {
    expect(formatQuietHours(QUIET_HOURS, 'America/New_York')).toBe('9:00 PM to 7:00 AM ET');
    expect(formatQuietHours({ ...QUIET_HOURS, start: '22:30' }, 'America/Los_Angeles')).toBe(
      '10:30 PM to 7:00 AM PT',
    );
  });

  it('leaves the zone out when there is none or it is unknown', () => {
    expect(formatQuietHours(QUIET_HOURS, null)).toBe('9:00 PM to 7:00 AM');
    expect(zoneName('Not/AZone')).toBe('');
  });
});
