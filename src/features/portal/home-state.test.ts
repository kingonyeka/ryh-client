import { makeMemberBooking } from '@/features/consultations/test-data';
import { makeEnrolment } from '@/features/enrollment/test-data';
import { COURSES_IN_PROGRESS, makeCertificate, NO_COURSES } from '@/features/learning/test-data';

import { homeSubtitle, homeTitle, taskDetail } from './home-copy';
import { nextBooking, pickHomeView, type HomeData } from './home-state';

const ZONE = 'America/New_York';
/** Tue 24 Nov 2026, 10:00 AM ET: the class in makeEnrolment is tonight at 7:00 PM ET. */
const NOW = new Date('2026-11-24T15:00:00.000Z');
const NOTHING: HomeData = {
  bookings: { upcoming: [], past: [] },
  enrolment: null,
  certificates: [],
  courses: NO_COURSES,
};

const inMinutes = (minutes: number) => new Date(NOW.getTime() + minutes * 60_000).toISOString();
const withBooking = (booking = makeMemberBooking()): HomeData => ({
  ...NOTHING,
  bookings: { upcoming: [booking], past: [] },
});
const kindOf = (data: HomeData, now = NOW) => pickHomeView(data, now, ZONE).kind;

describe('pickHomeView', () => {
  it('opens the waiting room 15 minutes before, even on a page left open', () => {
    expect(kindOf(withBooking(makeMemberBooking({ startsAt: inMinutes(16) })))).toBe('next-visit');
    expect(kindOf(withBooking(makeMemberBooking({ startsAt: inMinutes(15) })))).toBe('visit-soon');
    expect(
      kindOf(
        withBooking(makeMemberBooking({ startsAt: inMinutes(-5), visit: { state: 'admitted' } })),
      ),
    ).toBe('visit-soon');
  });

  it("doesn't open a visit that's over or missed", () => {
    expect(
      kindOf(
        withBooking(makeMemberBooking({ startsAt: inMinutes(-5), visit: { state: 'completed' } })),
      ),
    ).toBe('next-visit');
    expect(kindOf(withBooking(makeMemberBooking({ startsAt: inMinutes(-31) })))).toBe('returning');
  });

  it('skips a booking that lost its time', () => {
    const data = withBooking(makeMemberBooking({ status: 'conflict', visit: null }));

    expect(nextBooking(data, NOW)).toBeUndefined();
    expect(kindOf(data)).toBe('returning');
  });

  it('puts the open waiting room before the class, and the class before a later visit', () => {
    const enrolment = makeEnrolment();

    expect(
      kindOf({ ...withBooking(makeMemberBooking({ startsAt: inMinutes(10) })), enrolment }),
    ).toBe('visit-soon');
    expect(kindOf({ ...withBooking(), enrolment })).toBe('live-class');
  });

  it('only leads with a class that is today, on and open to them', () => {
    const enrolment = makeEnrolment();
    const session = enrolment.thisWeek?.session;
    if (!enrolment.thisWeek || !session) throw new Error('The test enrolment has a class.');

    expect(kindOf({ ...NOTHING, enrolment }, new Date('2026-11-23T15:00:00.000Z'))).toBe('course');
    expect(kindOf({ ...NOTHING, enrolment: { ...enrolment, status: 'paused' } })).toBe('course');
    expect(
      kindOf({
        ...NOTHING,
        enrolment: {
          ...enrolment,
          thisWeek: { ...enrolment.thisWeek, session: { ...session, cancelled: true } },
        },
      }),
    ).toBe('course');
  });

  it('celebrates a program certificate for 30 days, not a course one', () => {
    const finished = (daysAgo: number, kind = 'program') => ({
      ...NOTHING,
      certificates: [makeCertificate({ kind, completedAt: inMinutes(-daysAgo * 24 * 60) })],
    });

    expect(kindOf(finished(30))).toBe('program-complete');
    expect(kindOf(finished(31))).toBe('returning');
    expect(kindOf(finished(1, 'course'))).toBe('returning');
  });

  it('falls back to the course, then to a new or returning member', () => {
    expect(kindOf({ ...NOTHING, courses: COURSES_IN_PROGRESS })).toBe('course');
    expect(kindOf({ ...NOTHING, bookings: { upcoming: [], past: [makeMemberBooking()] } })).toBe(
      'returning',
    );
    expect(kindOf(NOTHING)).toBe('new');
    expect(kindOf({})).toBe('new');
  });
});

describe('homeSubtitle', () => {
  const subtitle = (data: HomeData, now = NOW) => homeSubtitle(pickHomeView(data, now), data, now);

  it('mentions the program next to a consultation', () => {
    const enrolment = makeEnrolment({ thisWeek: null });

    expect(
      subtitle({ ...withBooking(makeMemberBooking({ startsAt: inMinutes(5) })), enrolment }),
    ).toBe("Dr. Dieter's waiting room is open. Week 6 of your program is open, too.");
    expect(
      subtitle({
        ...withBooking(makeMemberBooking({ startsAt: inMinutes(3 * 24 * 60) })),
        enrolment,
      }),
    ).toMatch(/^Your Fit Consultation is on \w+day, and Week 6 of your program is open\.$/);
  });

  it('counts the lessons left, or says when the program starts', () => {
    const base = makeEnrolment({ thisWeek: null });
    const week = base.weeks[0];
    if (!week) throw new Error('The test enrolment has a week.');

    const oneLeft = {
      ...week,
      lessons: week.lessons.map((lesson, i) => ({ ...lesson, watched: i > 0 })),
    };
    const allDone = {
      ...week,
      lessons: week.lessons.map((lesson) => ({ ...lesson, watched: true })),
    };
    expect(subtitle({ ...NOTHING, enrolment: { ...base, weeks: [oneLeft] } })).toBe(
      'Week 6 is open. 1 lesson left this week.',
    );
    expect(subtitle({ ...NOTHING, enrolment: { ...base, weeks: [allDone] } })).toBe(
      'Week 6 is open.',
    );
    expect(
      subtitle({
        ...NOTHING,
        enrolment: {
          ...base,
          cohort: { ...base.cohort, startsOn: '2027-01-11' },
          progress: { ...base.progress, started: false, startsInDays: 48 },
        },
      }),
    ).toBe('The 12-Week Metabolic Reset starts on Mon 11 Jan.');
  });

  it('names the next lesson of a self-paced course', () => {
    expect(subtitle({ ...NOTHING, courses: COURSES_IN_PROGRESS })).toBe(
      'The 10-minute walk after meals is next in your course.',
    );
    expect(subtitle({ ...NOTHING, courses: { ...COURSES_IN_PROGRESS, continue: null } })).toBe(
      'Your course is waiting for you.',
    );
  });

  it('puts a visit this week after the class', () => {
    const start = new Date(2026, 10, 24, 19, 0);
    const base = makeEnrolment();
    const session = base.thisWeek?.session;
    if (!base.thisWeek || !session) throw new Error('The test enrolment has a class.');
    const enrolment = {
      ...base,
      thisWeek: {
        ...base.thisWeek,
        session: {
          ...session,
          startsAt: start.toISOString(),
          endsAt: new Date(2026, 10, 24, 20, 0).toISOString(),
        },
      },
    };
    const visit = makeMemberBooking({ startsAt: new Date(2026, 10, 26, 10, 30).toISOString() });

    expect(subtitle({ ...withBooking(visit), enrolment }, new Date(2026, 10, 24, 10, 0))).toBe(
      'Live class tonight at 7:00 PM, and your Fit Consultation is on Thursday.',
    );
  });
});

describe('homeTitle', () => {
  it('greets by the time of day, except for a new or graduating member', () => {
    const at = (hour: number) => new Date(2026, 10, 24, hour, 0);

    expect(homeTitle({ kind: 'course' }, 'Jane', at(9))).toBe('Good morning, Jane');
    expect(homeTitle({ kind: 'course' }, 'Jane', at(12))).toBe('Good afternoon, Jane');
    expect(homeTitle({ kind: 'returning' }, 'Jane', at(18))).toBe('Good evening, Jane');
    expect(homeTitle({ kind: 'new' }, 'Jane', at(9))).toBe('Welcome, Jane');
    expect(
      homeTitle({ kind: 'program-complete', certificate: makeCertificate() }, 'Jane', at(9)),
    ).toBe('You did it, Jane');
  });
});

describe('taskDetail', () => {
  const now = new Date(2026, 10, 24, 10, 0);
  const at = (day: number, hour: number) => new Date(2026, 10, day, hour, 0).toISOString();

  it('says when a class is and when work is due', () => {
    expect(taskDetail({ kind: 'lessons', detail: '4 lessons' }, now)).toBe('4 lessons');
    expect(taskDetail({ kind: 'quiz' }, now)).toBe('');
    expect(taskDetail({ kind: 'live', at: at(24, 19) }, now)).toBe('Tonight · 7:00 PM');
    expect(taskDetail({ kind: 'live', at: at(24, 12) }, now)).toBe('Today · 12:00 PM');
    expect(taskDetail({ kind: 'live', at: at(26, 19) }, now)).toBe('Thursday · 7:00 PM');
    expect(taskDetail({ kind: 'assignment', at: at(29, 20) }, now)).toBe('Due Sun 29 Nov');
    expect(taskDetail({ kind: 'quiz', at: at(27, 20) }, now)).toBe('Closes Fri 27 Nov');
  });
});
