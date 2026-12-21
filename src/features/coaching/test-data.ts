// Test-only coaching answers, shaped like the coaching service (apps/coaching: overview, class,
// assignment and quiz services).
import type {
  AssignmentDetail,
  AssignmentList,
  ClassLobby,
  ReplayPlay,
  Assignment,
  QuizAttempt,
  QuizResult,
  Quiz,
  QuizList,
  Replay,
  ReplayList,
  Schedule,
} from '@/features/enrollment';
import { makeSession, PROGRAM_WEEK_TITLES } from '@/features/enrollment/test-data';

const DAY_MS = 24 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;

/** Week 1's class: Tue 12 Jan 2027, 7 PM in New York. */
const FIRST_CLASS = Date.parse('2027-01-13T00:00:00.000Z');
const classAt = (week: number) => new Date(FIRST_CLASS + (week - 1) * 7 * DAY_MS).toISOString();
const at = (iso: string, hours: number) =>
  new Date(Date.parse(iso) + hours * HOUR_MS).toISOString();

/** Week 3 is tonight: weeks 1 and 2 are over, 4 to 12 to come. */
export const CURRENT_WEEK = 3;

function classState(week: number) {
  if (week < CURRENT_WEEK) return 'ended';
  return week === CURRENT_WEEK ? 'today' : 'upcoming';
}

export function makeSchedule(): Schedule {
  return {
    timeZone: 'America/New_York',
    schedule: 'Tuesdays · 7:00 PM ET',
    sessions: PROGRAM_WEEK_TITLES.map((title, index) => {
      const week = index + 1;
      const isOver = week < CURRENT_WEEK;
      return {
        ...makeSession({
          id: `ses-${week}`,
          week,
          title,
          startsAt: classAt(week),
          state: classState(week),
          replay: {
            status: isOver ? 'ready' : 'waiting',
            ready: isOver,
            durationSeconds: isOver ? 3480 : null,
            thumbnailUrl: null,
          },
        }),
        attended: isOver,
      };
    }),
  };
}

function assignment(week: number, overrides: Partial<Assignment> = {}): Assignment {
  return {
    week,
    title: `Week ${week} task`,
    minutes: 15,
    opensAt: at(classAt(week), 1),
    dueAt: at(classAt(week), 5 * 24),
    state: 'opens_with_week',
    submittedAt: null,
    reviewedAt: null,
    late: false,
    ...overrides,
  };
}

export function makeAssignments(): AssignmentList {
  const assignments = PROGRAM_WEEK_TITLES.map((_, index) => {
    const week = index + 1;
    if (week === 1) {
      return assignment(1, {
        title: 'Your starting point',
        state: 'reviewed',
        submittedAt: at(classAt(1), 4 * 24),
        reviewedAt: at(classAt(1), 4 * 24 + 31),
      });
    }
    if (week === 2) {
      return assignment(2, {
        title: 'Blood sugar check-in',
        state: 'submitted',
        submittedAt: at(classAt(2), 4 * 24),
      });
    }
    if (week === CURRENT_WEEK) return assignment(3, { title: 'Meal timing log', state: 'open' });
    return assignment(week);
  });
  return {
    assignments,
    dueThisWeek: assignments.filter(({ state }) => state === 'open'),
    stats: {
      total: 12,
      submitted: 2,
      reviewed: 1,
      onTime: 2,
      averageReviewHours: 31,
      nextDueAt: assignments[2]?.dueAt ?? null,
    },
  };
}

/** Every week's assignment still to open: the cohort hasn't started (MT·13). */
export function makeAssignmentsNotStarted(): AssignmentList {
  const assignments = PROGRAM_WEEK_TITLES.map((_, index) => assignment(index + 1));
  return {
    assignments,
    dueThisWeek: [],
    stats: {
      total: 12,
      submitted: 0,
      reviewed: 0,
      onTime: 0,
      averageReviewHours: null,
      nextDueAt: assignments[0]?.dueAt ?? null,
    },
  };
}

function quiz(week: number, overrides: Partial<Quiz> = {}): Quiz {
  return {
    week,
    title: PROGRAM_WEEK_TITLES[week - 1] ?? `Week ${week}`,
    questionCount: 5,
    passPercent: 80,
    opensAt: at(classAt(week), 1),
    closesAt: at(classAt(week), 4 * 24),
    state: 'opens_with_week',
    bestScorePercent: null,
    bestCorrect: null,
    attempts: 0,
    lastAttemptId: null,
    inProgressAttemptId: null,
    ...overrides,
  };
}

export function makeQuizzes(): QuizList {
  const quizzes = PROGRAM_WEEK_TITLES.map((_, index) => {
    const week = index + 1;
    if (week === 1) {
      return quiz(1, {
        state: 'passed',
        bestScorePercent: 90,
        bestCorrect: 4,
        attempts: 2,
        lastAttemptId: 'att-1',
      });
    }
    if (week === 2) {
      return quiz(2, {
        state: 'not_passed',
        bestScorePercent: 60,
        bestCorrect: 3,
        attempts: 1,
        lastAttemptId: 'att-2',
      });
    }
    if (week === CURRENT_WEEK) return quiz(3, { state: 'open' });
    return quiz(week);
  });
  return {
    quizzes,
    stats: {
      total: 12,
      passed: 1,
      averagePercent: 75,
      best: { percent: 90, week: 1 },
      retakesUsed: 1,
      nextClosesAt: quizzes[2]?.closesAt ?? null,
    },
  };
}

export function makeQuizzesNotStarted(): QuizList {
  return {
    quizzes: PROGRAM_WEEK_TITLES.map((_, index) => quiz(index + 1)),
    stats: {
      total: 12,
      passed: 0,
      averagePercent: null,
      best: null,
      retakesUsed: 0,
      nextClosesAt: null,
    },
  };
}

function replay(week: number, overrides: Partial<Replay> = {}): Replay {
  const session = makeSchedule().sessions[week - 1];
  const { attended: _attended, ...view } = session ?? { ...makeSession(), attended: false };
  return {
    ...view,
    watched: 'not_watched',
    positionSeconds: 0,
    hasSlides: true,
    hasTranscript: true,
    ...overrides,
  };
}

/** Tonight's class to come; week 2 watched, week 1 half watched (MT·16). */
export function makeReplays(): ReplayList {
  return {
    replays: [
      replay(3),
      replay(2, { watched: 'watched', positionSeconds: 3480 }),
      replay(1, { watched: 'in_progress', positionSeconds: 2400, hasSlides: false }),
    ],
    stats: { watched: 1, available: 2, watchedSeconds: 5880 },
    availableUntil: '2028-03-30T00:00:00.000Z',
    readyWithinHours: 2,
  };
}

export const NO_REPLAYS: ReplayList = {
  replays: [],
  stats: { watched: 0, available: 0, watchedSeconds: 0 },
  availableUntil: null,
  readyWithinHours: 2,
};

/** Week 3's assignment, open and not started (MT·08); due Mon 1 Feb 2027. */
export function makeAssignmentDetail(overrides: Partial<AssignmentDetail> = {}): AssignmentDetail {
  return {
    week: 3,
    title: '3-day meal timing log',
    instructions:
      'For 3 days this week, write down when you eat and how hungry you were. There are no wrong answers.',
    questions: [
      { key: 'q1', prompt: 'When did you usually eat your last meal?' },
      { key: 'q2', prompt: "What is one change you'll try next week?" },
    ],
    lookFor: ['Real times, not ideal ones', 'One change you’ll try next week'],
    minutes: 15,
    template: {
      id: 'file-template',
      name: 'Meal timing log template.pdf',
      bytes: 84_000,
      contentType: 'application/pdf',
      url: 'https://files.example.com/template.pdf',
    },
    opensAt: '2027-01-27T01:00:00.000Z',
    dueAt: '2027-02-01T04:59:00.000Z',
    state: 'open',
    reviewWithinHours: 48,
    submission: null,
    ...overrides,
  };
}

type Submission = NonNullable<AssignmentDetail['submission']>;

export function makeSubmission(overrides: Partial<Submission> = {}): Submission {
  return {
    id: 'sub-3',
    status: 'draft',
    answers: { q1: 'Around 8:30–9 pm on work days, 7 pm at the weekend.' },
    files: [],
    submittedAt: null,
    feedback: null,
    focusNext: null,
    reviewerName: null,
    reviewedAt: null,
    updatedAt: '2027-01-29T11:58:00.000Z',
    ...overrides,
  };
}

/** Week 3's check-in: five questions, the first two answered (MT·10). */
export function makeQuizAttempt(overrides: Partial<QuizAttempt> = {}): QuizAttempt {
  const prompts = [
    'When is blood sugar usually most stable?',
    'How long after lunch do cravings often peak?',
    "Your cravings are strongest at 9 pm. Based on this week's class, what is the best first change?",
    'Which drink is best with a late snack?',
    'How many nights should you start with when moving dinner earlier?',
  ];
  return {
    attemptId: 'att-3',
    week: 3,
    title: 'Week 3 check-in',
    passPercent: 80,
    total: 5,
    questions: prompts.map((prompt, index) => ({
      key: `q${index + 1}`,
      type: 'multiple_choice',
      points: 1,
      prompt,
      options: ['a', 'b', 'c', 'd'].map((key) => ({ key, text: `Option ${key.toUpperCase()}` })),
    })),
    answers: { q1: 'a', q2: 'b' },
    startedAt: '2027-01-28T18:00:00.000Z',
    endsAt: null,
    submitted: false,
    ...overrides,
  };
}

/** 4 of 5: passed, the fourth wrong. */
export function makeQuizResult(overrides: Partial<QuizResult> = {}): QuizResult {
  const attempt = makeQuizAttempt();
  return {
    correct: 4,
    total: 5,
    scorePercent: 80,
    passed: true,
    quizAveragePercent: 87,
    submittedAt: '2027-01-28T18:05:00.000Z',
    answersShownAt: null,
    review: attempt.questions.map((question, index) => ({
      key: question.key,
      type: 'multiple_choice',
      prompt: question.prompt,
      yourAnswer: { key: 'a', text: index === 3 ? 'Fruit juice' : 'Option A' },
      correct: index !== 3,
      correctAnswer: { key: 'a', text: index === 3 ? 'Water or herbal tea' : 'Option A' },
      explanation:
        index === 3 ? 'Juice raises blood sugar fast, which can make cravings worse later.' : null,
    })),
    ...overrides,
  };
}

/** Week 3's class lobby: starts at `startsAt`, joinable 10 minutes before. */
export function makeClassLobby(startsAt: string, overrides: Partial<ClassLobby> = {}): ClassLobby {
  return {
    ...makeSession({
      id: 'ses-3',
      week: 3,
      title: 'Meal timing & cravings',
      startsAt,
      state: 'joinable',
    }),
    programTitle: '12-Week Metabolic Reset',
    cohortName: 'January 2027',
    timeZone: 'America/New_York',
    coach: { name: 'Dr. Dieter', title: 'Lead Physician' },
    classmates: { joined: 9, members: 15 },
    you: { attended: false, rating: null },
    recorded: true,
    ...overrides,
  };
}

/** Week 2's replay, 40 minutes in. */
export function makeReplayPlay(overrides: Partial<ReplayPlay> = {}): ReplayPlay {
  return {
    sessionId: 'ses-2',
    title: 'Blood sugar basics',
    week: 2,
    playerUrl: 'https://player.vimeo.com/video/900002?h=abc',
    durationSeconds: 3480,
    positionSeconds: 2400,
    slides: {
      id: 'file-slides-2',
      name: 'Week 2 slides.pdf',
      bytes: 2_100_000,
      contentType: 'application/pdf',
      url: 'https://files.example.com/week-2-slides.pdf',
    },
    transcriptAvailable: true,
    availableUntil: '2028-03-30T00:00:00.000Z',
    ...overrides,
  };
}
