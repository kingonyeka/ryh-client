// Test-only consultations shaped like GET /v1/bookings (references/api-reference.md).
import type { MemberBooking, Visit } from './schemas';

const MINUTE_MS = 60_000;
const WAITING_ROOM_MINUTES = 15;

type BookingOverrides = Partial<Omit<MemberBooking, 'visit'>> & { visit?: Partial<Visit> | null };

/** A confirmed Fit Consultation with Dr. Dieter on Thu 26 Nov 2026, 10:30 AM ET. */
export function makeMemberBooking({
  visit,
  startsAt = '2026-11-26T15:30:00.000Z',
  ...overrides
}: BookingOverrides = {}): MemberBooking {
  const start = Date.parse(startsAt);
  const minutes = overrides.visitType?.minutes ?? 30;
  return {
    id: 'bk-1',
    status: 'confirmed',
    visitType: {
      key: 'fit',
      name: 'Metabolic Reset Fit Consultation',
      shortName: 'Fit Consultation',
      minutes,
    },
    clinician: { name: 'Dr. Dieter', title: 'Lead physician' },
    startsAt,
    endsAt: new Date(start + minutes * MINUTE_MS).toISOString(),
    ...overrides,
    visit:
      visit === null
        ? null
        : {
            state: 'scheduled',
            canReschedule: true,
            canCancel: true,
            rebookRequested: false,
            checkInFrom: new Date(start - WAITING_ROOM_MINUTES * MINUTE_MS).toISOString(),
            canCheckIn: false,
            ...visit,
          },
  };
}
