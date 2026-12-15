// Test-only consultations shaped like GET /v1/bookings (references/api-reference.md).
import type { Intake, MemberBooking, Visit } from './schemas';

const MINUTE_MS = 60_000;
const WAITING_ROOM_MINUTES = 15;
const DAY_MS = 24 * 60 * MINUTE_MS;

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
    reference: 'BK-CXAL7X',
    orderId: 'order-fit',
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
            changeBy: new Date(start - DAY_MS).toISOString(),
            canReschedule: true,
            canCancel: true,
            rebookRequested: false,
            checkInFrom: new Date(start - WAITING_ROOM_MINUTES * MINUTE_MS).toISOString(),
            canCheckIn: false,
            ...visit,
          },
  };
}

/** GET /bookings/:id/intake: one of each kind of question, one answered. */
export function makeIntake(overrides: Partial<Intake> = {}): Intake {
  return {
    submittedAt: null,
    editable: true,
    questions: [
      {
        id: 'q-goal',
        prompt: 'What would you most like to change first?',
        helpText: 'One thing is enough.',
        kind: 'long_text',
        required: true,
        answer: 'My energy after lunch',
      },
      {
        id: 'q-meds',
        prompt: 'Do you take any medicine every day?',
        helpText: null,
        kind: 'yes_no',
        required: true,
        answer: null,
      },
      {
        id: 'q-sleep',
        prompt: 'How well do you sleep?',
        helpText: '1 is badly, 5 is very well.',
        kind: 'scale',
        required: false,
        answer: null,
      },
      {
        id: 'q-water',
        prompt: 'How many glasses of water do you drink a day?',
        helpText: null,
        kind: 'number',
        required: false,
        answer: null,
      },
    ],
    ...overrides,
  };
}
