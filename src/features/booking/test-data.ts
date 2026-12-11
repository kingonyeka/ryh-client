// Test-only data shaped like the booking and coaching APIs (references/api-reference.md).
import type { Program } from '@/features/enrollment';

import type { Availability, Booking, ConsultationType } from './schemas';

export const TEST_TYPES: ConsultationType[] = [
  {
    key: 'fit',
    name: 'Metabolic Reset Fit Consultation',
    shortName: 'Fit Consultation',
    minutes: 30,
    productSlug: 'fit-consultation',
    description: 'A short call to check whether the 12-week Reset fits you, and what to do first.',
  },
  {
    key: 'strategy',
    name: 'Weight & Metabolic Strategy Consultation',
    shortName: 'Strategy Consultation',
    minutes: 75,
    productSlug: 'strategy-consultation',
    description: 'A full one-to-one review of your history, habits and health markers.',
  },
];

export const TEST_PROGRAM: Program = {
  title: '12-Week Metabolic Reset',
  maxPeople: 15,
  nextCohort: { startsOn: '2027-01-11', capacity: 15, placesLeft: 4 },
};

const at = (date: string, hour: number) =>
  new Date(`${date}T${String(hour).padStart(2, '0')}:00:00Z`).toISOString();

function openDay(date: string, weekday: string): Availability['days'][number] {
  return {
    date,
    weekday,
    open: 3,
    closed: false,
    slots: [
      { startsAt: at(date, 14), label: '9:00 AM', period: 'morning', available: true },
      { startsAt: at(date, 15), label: '10:00 AM', period: 'morning', available: false },
      { startsAt: at(date, 16), label: '11:00 AM', period: 'morning', available: true },
      { startsAt: at(date, 18), label: '1:00 PM', period: 'afternoon', available: true },
    ],
  };
}

const closedDay = (date: string, weekday: string) => ({
  date,
  weekday,
  open: 0,
  closed: true,
  slots: [],
});

/** Mon Nov 23 – Sun Nov 29 2026, Eastern; Thursday and Sunday closed. */
export const TEST_AVAILABILITY: Availability = {
  timeZone: 'America/New_York',
  zoneLabel: 'ET',
  from: '2026-11-23',
  to: '2026-11-29',
  nextAvailable: at('2026-11-23', 14),
  days: [
    openDay('2026-11-23', 'Mon'),
    openDay('2026-11-24', 'Tue'),
    openDay('2026-11-25', 'Wed'),
    closedDay('2026-11-26', 'Thu'),
    openDay('2026-11-27', 'Fri'),
    openDay('2026-11-28', 'Sat'),
    closedDay('2026-11-29', 'Sun'),
  ],
};

export const TEST_BOOKING_ID = '11111111-1111-4111-8111-111111111111';

/** A held Fit Consultation on Mon Nov 23 at 9:00 AM ET, held for another 9 minutes. */
export function makeBooking(overrides: Partial<Booking> = {}): Booking {
  return {
    id: TEST_BOOKING_ID,
    status: 'held',
    visitType: { key: 'fit', shortName: 'Fit Consultation', minutes: 30 },
    startsAt: at('2026-11-23', 14),
    timeZone: 'America/New_York',
    local: { date: 'Mon, Nov 23', time: '9:00 AM', zone: 'ET' },
    hold: { expiresAt: new Date(Date.now() + 9 * 60 * 1000).toISOString() },
    details: { fullName: null, email: null, phone: null },
    detailsComplete: false,
    ...overrides,
  };
}

/** What a held booking with its details in gives payment (`checkout`). */
export const READY_CHECKOUT: NonNullable<Booking['checkout']> = {
  productSlug: 'fit-consultation',
  metadata: { bookingId: TEST_BOOKING_ID, visitType: 'fit' },
  guest: { fullName: 'Jane Test', email: 'test@example.com', phone: '+15550142290' },
};
