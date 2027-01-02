// Test-only consultations shaped like GET /v1/bookings (references/api-reference.md).
import type { Intake, MemberBooking, PrepTask, Visit, VisitPrep } from './schemas';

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
            cancellation: { freeUntilHours: 24, maxReschedules: 2 },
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

export function makePrepTask(overrides: Partial<PrepTask> = {}): PrepTask {
  return {
    id: 'task-1',
    kind: 'readings',
    label: 'Log your blood pressure each morning',
    healthKind: 'blood_pressure',
    count: 7,
    dueOn: null,
    doneAt: null,
    progress: { done: 7, of: 7 },
    done: true,
    ...overrides,
  };
}

/** GET /bookings/:id/prep (shapes from the backend's prep.service.ts): one of each kind of task. */
export function makePrep(
  bookingId: string,
  startsAt: string,
  tasks: PrepTask[] = [
    makePrepTask(),
    makePrepTask({
      id: 'task-2',
      kind: 'upload',
      label: 'Upload your fasting blood test',
      healthKind: null,
      count: null,
      dueOn: new Date(Date.parse(startsAt) - 3 * DAY_MS).toISOString().slice(0, 10),
      progress: { done: 0, of: 1 },
      done: false,
    }),
    makePrepTask({
      id: 'task-3',
      kind: 'weigh_in',
      label: 'Weigh in on the morning of your visit',
      healthKind: null,
      count: null,
      progress: { done: 0, of: 1 },
      done: false,
    }),
    makePrepTask({
      id: 'task-4',
      kind: 'checkin',
      label: 'Write down how you feel after lunch',
      healthKind: null,
      count: null,
      progress: { done: 0, of: 1 },
      done: false,
    }),
  ],
): VisitPrep {
  return {
    bookingId,
    startsAt,
    prep: {
      agenda: ['Your blood-pressure readings', 'HbA1c recheck', 'Weight and waist trend'],
      note: 'Based on your last visit and your plan.',
      tasks,
      done: tasks.filter((task) => task.done).length,
      total: tasks.length,
    },
  };
}
