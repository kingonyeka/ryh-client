// Test-only cohorts and coaching answers, shaped like the coaching API.
import type { Program, ProgramDates } from './api';
import type {
  ClassSession,
  CoachingMe,
  Cohort,
  Enrolment,
  Hold,
  Screening,
  ScreeningAnswer,
} from './schemas';

const DAY_MS = 24 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;

/** The program's 12 weeks (CE·01, MT·03). */
export const PROGRAM_WEEK_TITLES = [
  'Why weight settles in the middle',
  'Blood sugar basics',
  'Meal timing & cravings',
  'Protein & fullness',
  'Movement that fits your life',
  'Sleep, stress & hunger',
  'Eating out & social life',
  'Plateaus & mid-point review',
  'Strength at home',
  'Emotional eating',
  'Keeping it off',
  'Your plan for life',
] as const;

export function makeCohort(overrides: Partial<Cohort> = {}): Cohort {
  return {
    id: 'co1',
    name: 'January 2027',
    startsOn: '2027-01-11',
    timeZone: 'America/New_York',
    schedule: 'Tuesdays · 7:00 PM ET',
    classCount: 12,
    welcomeCallAt: '2027-01-06T00:00:00.000Z',
    capacity: 15,
    placesLeft: 4,
    signupsOpen: true,
    signupsOpenAt: null,
    ...overrides,
  };
}

export const TEST_COHORTS: Cohort[] = [
  makeCohort(),
  makeCohort({
    id: 'co2',
    name: 'February 2027',
    startsOn: '2027-02-08',
    schedule: 'Wednesdays · 12:00 PM ET',
    placesLeft: 9,
  }),
  makeCohort({ id: 'co3', name: 'March 2027', startsOn: '2027-03-08', placesLeft: 0 }),
];

export const TEST_HOLD: Hold = {
  holdId: 'hold-1',
  cohortId: 'co1',
  expiresAt: '2099-01-01T00:00:00.000Z',
  checkout: {
    productSlug: '12-week-reset',
    metadata: { coachingHoldId: 'hold-1', cohortId: 'co1' },
  },
};

export function makeMe(overrides: Partial<CoachingMe> = {}): CoachingMe {
  return {
    enrolments: [],
    currentEnrolmentId: null,
    hold: {
      holdId: 'hold-1',
      cohortId: 'co1',
      expiresAt: new Date(Date.now() + 14 * 60_000).toISOString(),
    },
    onWaitlist: false,
    ...overrides,
  };
}

/** GET /coaching/screening's questions, as the coaching service asks them. */
export const TEST_SCREENING_QUESTIONS: Screening['questions'] = [
  { key: 'pregnantOrBreastfeeding', text: 'Are you pregnant or breastfeeding?' },
  { key: 'under18', text: 'Are you under 18?' },
  { key: 'eatingDisorder', text: 'Have you ever had an eating disorder?' },
  { key: 'recentSurgery', text: 'Have you had surgery in the last 3 months?' },
];

/** A safety-check answer: a pass from today by default. */
export function makeScreeningAnswer(overrides: Partial<ScreeningAnswer> = {}): ScreeningAnswer {
  const answeredAt = new Date();
  return {
    id: 'scr-1',
    eligible: true,
    reasons: [],
    answeredAt: answeredAt.toISOString(),
    validUntil: new Date(answeredAt.getTime() + 90 * 86_400_000).toISOString(),
    ...overrides,
  };
}

export function makeScreening(latest: ScreeningAnswer | null = makeScreeningAnswer()): Screening {
  return { questions: TEST_SCREENING_QUESTIONS, latest };
}

/** Week 6 of 12 (Tuesday classes): one of four lessons watched, the quiz not open yet. */
/** A class as the coaching service shows it (`classes.view`): an hour, joinable 10 min before. */
export function makeSession(overrides: Partial<ClassSession> = {}): ClassSession {
  const startsAt = overrides.startsAt ?? '2026-11-25T00:00:00.000Z';
  const start = Date.parse(startsAt);
  return {
    id: 'ses-6',
    week: 6,
    title: 'Movement that fits your life',
    startsAt,
    endsAt: new Date(start + HOUR_MS).toISOString(),
    minutes: 60,
    state: 'upcoming',
    joinOpensAt: new Date(start - HOUR_MS / 6).toISOString(),
    cancelled: false,
    replay: { status: 'waiting', ready: false, durationSeconds: null, thumbnailUrl: null },
    ...overrides,
  };
}

export function makeEnrolment(overrides: Partial<Enrolment> = {}): Enrolment {
  return {
    id: 'enr-1',
    status: 'active',
    program: {
      title: '12-Week Metabolic Reset',
      weeks: 12,
      coach: { name: 'Dr. Dieter', title: 'Lead Physician' },
    },
    cohort: {
      id: 'co1',
      name: 'Fall 2026',
      startsOn: '2026-10-20',
      timeZone: 'America/New_York',
      schedule: 'Tuesdays · 7:00 PM ET',
      members: 12,
      capacity: 15,
    },
    progress: { week: 6, of: 12, percent: 48, started: true, startsInDays: null },
    thisWeek: {
      week: 6,
      title: 'Movement that fits your life',
      session: makeSession(),
      todo: [
        { kind: 'lessons', title: 'Watch the Week 6 lessons', detail: '4 lessons', done: false },
        {
          kind: 'live',
          title: 'Live class with Dr. Dieter',
          at: '2026-11-25T00:00:00.000Z',
          done: false,
        },
        {
          kind: 'assignment',
          title: 'Assignment: Movement log',
          at: '2026-11-30T04:59:00.000Z',
          done: true,
        },
        {
          kind: 'quiz',
          title: 'Quiz: Week 6 check-in',
          at: '2026-11-28T04:59:00.000Z',
          done: false,
        },
      ],
      done: 1,
      resources: [
        {
          id: 'file-slides-6',
          name: 'Week 6 slides.pdf',
          bytes: 2_100_000,
          contentType: 'application/pdf',
          url: 'https://files.example.com/week-6-slides.pdf',
        },
      ],
    },
    welcomeCall: makeSession({
      id: 'ses-0',
      week: 0,
      title: 'Welcome call',
      startsAt: '2026-10-15T23:00:00.000Z',
      state: 'ended',
    }),
    weeks: [
      {
        week: 6,
        title: 'Movement that fits your life',
        classAt: '2026-11-25T00:00:00.000Z',
        sessionId: 'ses-6',
        live: 'upcoming',
        assignment: {
          title: 'Movement log',
          dueAt: '2026-11-30T04:59:00.000Z',
          status: 'submitted',
        },
        quiz: {
          title: 'Week 6 check-in',
          closesAt: '2026-11-28T04:59:00.000Z',
          status: 'opens_with_week',
          scorePercent: null,
        },
        lessons: [
          {
            title: 'Why movement matters more than exercise',
            minutes: 6,
            videoId: 'v1',
            watched: true,
          },
          { title: 'The 10-minute walk after meals', minutes: 8, videoId: 'v2', watched: false },
          { title: 'Strength basics at home', minutes: 4, videoId: null, watched: false },
          { title: 'Building your movement routine', minutes: 7, videoId: 'v4', watched: false },
        ],
        contentOpen: true,
      },
    ],
    comingUp: [
      {
        kind: 'class',
        at: '2026-11-25T00:00:00.000Z',
        title: 'Live class · Week 6',
        detail: 'Movement that fits your life',
        week: 6,
      },
    ],
    stats: {
      classesAttended: 5,
      classesHeld: 5,
      assignmentsSubmitted: 6,
      assignmentsReviewed: 5,
      quizAveragePercent: 90,
    },
    members: [
      { initials: 'AO', name: 'Ada O.', you: false },
      { initials: 'KM', name: 'Kim M.', you: false },
      { initials: 'JS', name: 'Jon S.', you: false },
      { initials: 'RB', name: 'Rae B.', you: false },
      { initials: 'JT', name: 'Jane T.', you: true },
    ],
    replays: [],
    ...overrides,
  };
}

/** GET /coaching/program's answer: the next cohort open, two more dates, the 12 weeks. */
export function makeProgramAnswer(overrides: Record<string, unknown> = {}) {
  return {
    program: {
      slug: '12-week-reset',
      title: '12-Week Metabolic Reset',
      tagline: 'Change your metabolism with a doctor in your corner',
      description: 'Meet Dr. Dieter live every week with up to 14 other people.',
      productSlug: '12-week-reset',
      weeks: 12,
      maxPeople: 15,
      coach: { name: 'Dr. Dieter', title: 'Lead Physician' },
    },
    week: {
      liveClassMinutes: 60,
      lessons: { min: 2, max: 3 },
      assignment: true,
      quizQuestions: 5,
    },
    weeks: PROGRAM_WEEK_TITLES.map((title, index) => ({ week: index + 1, title, summary: '' })),
    nextCohort: TEST_COHORTS[0],
    otherCohorts: TEST_COHORTS.slice(1, 2),
    cohorts: TEST_COHORTS,
    nextSignupsOpenAt: null,
    nextSignupsCohortStartsOn: null,
    stats: { cohortsCompleted: 5, attendanceRate: 84, averageRating: 4.8 },
    ...overrides,
  };
}

/** No cohort takes sign-ups: the next opens on Mon 15 Mar 2027 and starts on Mon 12 Apr. */
export const NO_COHORT_OPEN = makeProgramAnswer({
  nextCohort: null,
  otherCohorts: [],
  cohorts: [],
  nextSignupsOpenAt: '2027-03-15T13:00:00.000Z',
  nextSignupsCohortStartsOn: '2027-04-12',
});

/** The program as `getProgram()` returns it. */
export function makeProgram(overrides: Partial<Program> = {}): Program {
  return {
    title: '12-Week Metabolic Reset',
    maxPeople: 15,
    weekCount: 12,
    coach: { name: 'Dr. Dieter', title: 'Lead Physician' },
    week: { liveClassMinutes: 60, lessons: { min: 2, max: 3 }, quizQuestions: 5 },
    weeks: PROGRAM_WEEK_TITLES.map((title, index) => ({ week: index + 1, title, summary: '' })),
    nextCohort: makeCohort(),
    otherCohorts: TEST_COHORTS.slice(1, 2),
    nextSignupsOpenAt: null,
    nextSignupsCohortStartsOn: null,
    stats: { cohortsCompleted: 5, attendanceRate: 84, averageRating: 4.8 },
    ...overrides,
  };
}

/**
 * Three weeks of the program around `classAt`, week 3's live class: the welcome call three weeks
 * before, a quiz three days after each class and an assignment two days after that.
 */
export function makeProgramDates(classAt: string): ProgramDates {
  const at = (days: number) => new Date(Date.parse(classAt) + days * DAY_MS).toISOString();
  const titles = ['Welcome call', 'How metabolism works', 'Blood sugar', 'Meal timing & cravings'];
  return {
    sessions: titles.map((title, week) => ({
      ...makeSession({ id: `ses-${week}`, week, title, startsAt: at((week - 3) * 7) }),
      attended: false,
    })),
    assignments: [1, 2, 3].map((week) => ({
      week,
      title: week === 3 ? 'Meal timing log' : `Week ${week} log`,
      minutes: 15,
      opensAt: at((week - 3) * 7),
      dueAt: at((week - 3) * 7 + 5),
      state: week === 3 ? 'open' : 'submitted',
      submittedAt: week === 3 ? null : at((week - 3) * 7 + 4),
      reviewedAt: null,
      late: false,
    })),
    quizzes: [1, 2, 3].map((week) => ({
      week,
      title: `Week ${week} check-in`,
      questionCount: 5,
      passPercent: 80,
      opensAt: at((week - 3) * 7),
      closesAt: at((week - 3) * 7 + 3),
      state: week === 3 ? 'open' : 'passed',
      bestScorePercent: week === 3 ? null : 100,
      bestCorrect: week === 3 ? null : 5,
      attempts: week === 3 ? 0 : 1,
      lastAttemptId: week === 3 ? null : `attempt-${week}`,
      inProgressAttemptId: null,
    })),
  };
}

/** The Schedule, Assignments and Quizzes tabs' answers for these dates, as the API sends them. */
export function programDatesAnswers(enrolmentId: string, dates: ProgramDates) {
  const path = `/coaching/enrolments/${enrolmentId}`;
  const due = dates.assignments.filter(({ state }) => state === 'open' || state === 'draft');
  const submitted = dates.assignments.filter(({ submittedAt }) => submittedAt);
  const passed = dates.quizzes.filter(({ state }) => state === 'passed');
  return {
    [`${path}/schedule`]: {
      timeZone: 'America/New_York',
      schedule: 'Tuesdays · 7:00 PM ET',
      sessions: dates.sessions,
    },
    [`${path}/assignments`]: {
      assignments: dates.assignments,
      dueThisWeek: due,
      stats: {
        total: dates.assignments.length,
        submitted: submitted.length,
        reviewed: dates.assignments.filter(({ state }) => state === 'reviewed').length,
        onTime: submitted.filter(({ late }) => !late).length,
        averageReviewHours: null,
        nextDueAt: due[0]?.dueAt ?? null,
      },
    },
    [`${path}/quizzes`]: {
      quizzes: dates.quizzes,
      stats: {
        total: dates.quizzes.length,
        passed: passed.length,
        averagePercent: passed.length ? 100 : null,
        best: passed[0] ? { percent: 100, week: passed[0].week } : null,
        retakesUsed: 0,
        nextClosesAt: dates.quizzes.find(({ state }) => state === 'open')?.closesAt ?? null,
      },
    },
  };
}
