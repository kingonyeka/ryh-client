import { makeMemberBooking } from '@/features/consultations/test-data';
import { makeProgramDates } from '@/features/enrollment/test-data';

import { calendarEvents, isOver } from './events';

const CLASS_AT = '2027-01-27T00:00:00.000Z';

describe('calendarEvents', () => {
  it('merges consultations, classes and deadlines, soonest first', () => {
    const booking = makeMemberBooking({ startsAt: '2027-01-28T15:30:00.000Z' });
    const events = calendarEvents({ upcoming: [booking], past: [] }, makeProgramDates(CLASS_AT));

    expect(events).toHaveLength(4 + 3 + 3 + 1);
    expect(events.map(({ startsAt }) => startsAt)).toEqual(
      events.map(({ startsAt }) => startsAt).sort(),
    );
    expect(events[0]).toMatchObject({ kind: 'welcome', title: 'Welcome call' });
    expect(events.find(({ kind }) => kind === 'consultation')).toMatchObject({
      title: 'Metabolic Reset Fit Consultation',
      detail: 'Video call with Dr. Dieter · 30 min',
      href: '/consultations/bk-1',
    });
    expect(events.filter(({ kind }) => kind === 'class').at(-1)).toMatchObject({
      title: 'Live class · Week 3: Meal timing & cravings',
      shortTitle: 'W3 live class',
      startsAt: CLASS_AT,
    });
    expect(events.filter(({ kind }) => kind === 'assignment')).toMatchObject([
      { detail: 'Sent' },
      { detail: 'Sent' },
      { title: 'Assignment due · Meal timing log', detail: 'Not started' },
    ]);
    expect(events.filter(({ kind }) => kind === 'quiz')).toMatchObject([
      { detail: '5 questions · Passed' },
      { detail: '5 questions · Passed' },
      { title: 'Quiz closes · Week 3 check-in', detail: '5 questions' },
    ]);
  });

  it('leaves out what is cancelled or has no date yet', () => {
    const dates = makeProgramDates(CLASS_AT);
    const events = calendarEvents(
      { upcoming: [], past: [makeMemberBooking({ status: 'cancelled', visit: null })] },
      {
        sessions: dates.sessions.map((session) => ({ ...session, cancelled: true })),
        assignments: dates.assignments.map((item) => ({ ...item, dueAt: null })),
        quizzes: dates.quizzes.map((item) => ({ ...item, closesAt: null })),
      },
    );
    expect(events).toEqual([]);
    expect(calendarEvents(undefined, undefined)).toEqual([]);
  });

  it('is over after its end, or after its deadline', () => {
    const now = new Date('2027-01-27T00:30:00.000Z');
    const event = { id: 'e', title: '', shortTitle: '', detail: '', startsAt: CLASS_AT };
    expect(isOver({ ...event, kind: 'class', endsAt: '2027-01-27T01:00:00.000Z' }, now)).toBe(
      false,
    );
    expect(isOver({ ...event, kind: 'quiz' }, now)).toBe(true);
  });
});
