// Test-only visits shaped like GET /v1/bookings/:id/visit (references/api-reference.md).
import type { VisitQuestion, VisitRoom } from './schemas';

type RoomOverrides = Partial<Omit<VisitRoom, 'clinician'>> & {
  clinician?: Partial<VisitRoom['clinician']>;
};

const MINUTE_MS = 60_000;

/** The waiting room is open, 10 minutes before the call; nobody has checked in yet. */
export function makeVisitRoom({ clinician, ...overrides }: RoomOverrides = {}): VisitRoom {
  const now = Date.now();
  return {
    reference: 'BK-CXAL7X',
    state: 'scheduled',
    startsAt: new Date(now + 10 * MINUTE_MS).toISOString(),
    checkInFrom: new Date(now - 5 * MINUTE_MS).toISOString(),
    canCheckIn: true,
    checkedInAt: null,
    admitted: false,
    recording: true,
    sharedNotes: null,
    ...overrides,
    clinician: { name: 'Dr. Dieter', inRoom: false, runningLateMinutes: null, ...clinician },
  };
}

export function makeVisitQuestion(overrides: Partial<VisitQuestion> = {}): VisitQuestion {
  return {
    id: 'vq-1',
    askedBy: 'patient',
    kind: 'text',
    prompt: 'What does my BMI mean for me?',
    answer: null,
    answeredAt: null,
    ...overrides,
  };
}
