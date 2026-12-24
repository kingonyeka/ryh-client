import { z } from 'zod';

// The 12-week program's sign-up (references/api-reference.md → The 12-week program).

/** GET /coaching/cohorts: a start date people can pick. */
export const cohortSchema = z.object({
  id: z.string(),
  /** "January 2027" */
  name: z.string(),
  /** The first day (YYYY-MM-DD). */
  startsOn: z.string(),
  timeZone: z.string(),
  /** "Tuesdays · 7:00 PM ET", in the cohort's zone. */
  schedule: z.string().nullable(),
  classCount: z.number(),
  welcomeCallAt: z.string().nullish(),
  capacity: z.number(),
  placesLeft: z.number(),
  /** Taking sign-ups now (for anyone, or the waitlist first). */
  signupsOpen: z.boolean(),
  signupsOpenAt: z.string().nullish(),
});

export const cohortListSchema = z.object({ cohorts: z.array(cohortSchema) });

/** POST /coaching/cohorts/:id/holds → 201: the place, held for 15 minutes. */
export const holdSchema = z.object({
  holdId: z.string(),
  cohortId: z.string(),
  expiresAt: z.string(),
  /** Sent to POST /checkout as the item's product and metadata. */
  checkout: z.object({ productSlug: z.string(), metadata: z.record(z.string(), z.string()) }),
});

/** GET /coaching/me: their places, and a hold to resume paying for. */
export const coachingMeSchema = z.object({
  enrolments: z.array(
    z.object({
      id: z.string(),
      /** active, or paused (a missed instalment) */
      status: z.string(),
      /** upcoming, running or finished (the last class is over) */
      state: z.string(),
      cohort: z.object({ id: z.string(), name: z.string(), startsOn: z.string() }),
    }),
  ),
  /** The enrolment running now, else the next one; null when there's neither. */
  currentEnrolmentId: z.string().nullable(),
  hold: z.object({ holdId: z.string(), cohortId: z.string(), expiresAt: z.string() }).nullable(),
  onWaitlist: z.boolean(),
});

/** A file members download: a week's resources, slides, an assignment template. */
export const programFileSchema = z.object({
  id: z.string(),
  name: z.string(),
  bytes: z.number(),
  contentType: z.string(),
  /** Signed, short-lived. */
  url: z.string(),
});

/** A live class, as the dashboard and the tabs show it (coaching's `classes.view`). */
export const classSessionSchema = z.object({
  id: z.string(),
  /** 0 is the welcome call. */
  week: z.number(),
  title: z.string(),
  startsAt: z.string(),
  endsAt: z.string(),
  minutes: z.number(),
  /** upcoming, today ("Tonight"), joinable (10 minutes before), live, ended or cancelled */
  state: z.string(),
  /** When "Join" opens (10 minutes before). */
  joinOpensAt: z.string(),
  cancelled: z.boolean(),
  replay: z.object({
    /** waiting, processing, ready or failed */
    status: z.string(),
    ready: z.boolean(),
    durationSeconds: z.number().nullable(),
    thumbnailUrl: z.string().nullable(),
  }),
});

const programWeekSchema = z.object({
  week: z.number(),
  title: z.string(),
  classAt: z.string().nullable(),
  sessionId: z.string().nullable(),
  /** attended, watched_replay, missed, cancelled, live, tonight or upcoming */
  live: z.string(),
  assignment: z
    .object({
      title: z.string(),
      dueAt: z.string().nullable(),
      /** opens_with_week, due, submitted or reviewed */
      status: z.string(),
    })
    .nullable(),
  quiz: z
    .object({
      title: z.string(),
      closesAt: z.string().nullable(),
      /** opens_with_week, open, passed or not_passed */
      status: z.string(),
      scorePercent: z.number().nullable(),
    })
    .nullable(),
  lessons: z.array(
    z.object({
      title: z.string(),
      minutes: z.number(),
      /** Missing for a reading. */
      videoId: z.string().nullish(),
      watched: z.boolean(),
    }),
  ),
  contentOpen: z.boolean(),
});

/** One thing to do this week; `at` is when the class starts, or what's due. */
const weekTaskSchema = z.object({
  /** lessons, live, assignment or quiz */
  kind: z.string(),
  title: z.string(),
  detail: z.string().nullish(),
  at: z.string().nullish(),
  done: z.boolean(),
});

/** "Coming up": classes, assignment due dates and quiz deadlines still ahead (four at most). */
const comingUpSchema = z.object({
  /** class, assignment_due or quiz_closes */
  kind: z.string(),
  at: z.string(),
  title: z.string(),
  detail: z.string().nullable(),
  week: z.number(),
});

/** GET /coaching/enrolments/:id: the dashboard and the Overview tab. */
export const enrolmentSchema = z.object({
  id: z.string(),
  /** active or paused (a missed instalment) */
  status: z.string(),
  program: z.object({
    title: z.string(),
    weeks: z.number(),
    coach: z.object({ name: z.string(), title: z.string() }),
  }),
  cohort: z.object({
    id: z.string(),
    name: z.string(),
    startsOn: z.string(),
    timeZone: z.string(),
    /** "Tuesdays · 7:00 PM ET", in the cohort's zone. */
    schedule: z.string().nullable(),
    members: z.number(),
    capacity: z.number(),
  }),
  progress: z.object({
    week: z.number(),
    of: z.number(),
    percent: z.number(),
    started: z.boolean(),
    startsInDays: z.number().nullable(),
  }),
  thisWeek: z
    .object({
      week: z.number(),
      title: z.string(),
      session: classSessionSchema.nullable(),
      todo: z.array(weekTaskSchema),
      done: z.number(),
      resources: z.array(programFileSchema),
    })
    .nullable(),
  welcomeCall: classSessionSchema.nullable(),
  weeks: z.array(programWeekSchema),
  comingUp: z.array(comingUpSchema),
  stats: z.object({
    classesAttended: z.number(),
    classesHeld: z.number(),
    assignmentsSubmitted: z.number(),
    assignmentsReviewed: z.number(),
    quizAveragePercent: z.number().nullable(),
  }),
  /** The group, as "TA" / "Tolu A."; `you` marks the member. */
  members: z.array(z.object({ initials: z.string(), name: z.string(), you: z.boolean() })),
  /** The two latest replays that are ready. */
  replays: z.array(
    z.object({
      sessionId: z.string(),
      week: z.number(),
      title: z.string(),
      startsAt: z.string(),
      durationSeconds: z.number().nullable(),
      thumbnailUrl: z.string().nullable(),
    }),
  ),
});

/** GET /coaching/enrolments/:id/schedule: every class (week 0 is the welcome call). */
export const scheduleSchema = z.object({
  timeZone: z.string(),
  schedule: z.string().nullable(),
  sessions: z.array(classSessionSchema.extend({ attended: z.boolean() })),
});

const assignmentItemSchema = z.object({
  week: z.number(),
  title: z.string(),
  minutes: z.number(),
  /** Null until the week has a class. */
  opensAt: z.string().nullable(),
  dueAt: z.string().nullable(),
  /** opens_with_week, open, draft, submitted or reviewed */
  state: z.string(),
  submittedAt: z.string().nullable(),
  reviewedAt: z.string().nullable(),
  late: z.boolean(),
});

/** GET /coaching/enrolments/:id/assignments: every week's, and "Your progress". */
export const assignmentListSchema = z.object({
  assignments: z.array(assignmentItemSchema),
  dueThisWeek: z.array(assignmentItemSchema),
  stats: z.object({
    total: z.number(),
    submitted: z.number(),
    reviewed: z.number(),
    onTime: z.number(),
    averageReviewHours: z.number().nullable(),
    nextDueAt: z.string().nullable(),
  }),
});

/** GET /coaching/enrolments/:id/quizzes: every week's, and "Your quiz scores". */
export const quizListSchema = z.object({
  quizzes: z.array(
    z.object({
      week: z.number(),
      title: z.string(),
      questionCount: z.number(),
      passPercent: z.number(),
      opensAt: z.string().nullable(),
      closesAt: z.string().nullable(),
      /** opens_with_week, open, in_progress, passed or not_passed */
      state: z.string(),
      bestScorePercent: z.number().nullable(),
      bestCorrect: z.number().nullable(),
      /** Submitted attempts. */
      attempts: z.number(),
      lastAttemptId: z.string().nullable(),
      inProgressAttemptId: z.string().nullable(),
      /** null: as many as they like. */
      maxAttempts: z.number().nullish(),
      attemptsLeft: z.number().nullish(),
      timeLimitMinutes: z.number().nullish(),
    }),
  ),
  stats: z.object({
    total: z.number(),
    passed: z.number(),
    averagePercent: z.number().nullable(),
    best: z.object({ percent: z.number().nullable(), week: z.number().nullable() }).nullable(),
    retakesUsed: z.number(),
    nextClosesAt: z.string().nullable(),
  }),
});

/** GET /coaching/enrolments/:id/replays: classes up to a day ahead, newest first. */
export const replayListSchema = z.object({
  replays: z.array(
    classSessionSchema.extend({
      /** watched, in_progress or not_watched */
      watched: z.string(),
      positionSeconds: z.number(),
      hasSlides: z.boolean(),
      hasTranscript: z.boolean(),
    }),
  ),
  stats: z.object({ watched: z.number(), available: z.number(), watchedSeconds: z.number() }),
  /** 12 months after the last class. */
  availableUntil: z.string().nullable(),
  readyWithinHours: z.number(),
});

/** GET / PUT / POST …/assignments/:week(/submit): the page, with their draft or feedback. */
export const assignmentDetailSchema = z.object({
  week: z.number(),
  title: z.string(),
  instructions: z.string(),
  questions: z.array(z.object({ key: z.string(), prompt: z.string() })),
  /** "What Dr. Dieter looks for". */
  lookFor: z.array(z.string()),
  minutes: z.number(),
  template: programFileSchema.nullable(),
  opensAt: z.string().nullable(),
  dueAt: z.string().nullable(),
  /** opens_with_week, open, draft, submitted or reviewed */
  state: z.string(),
  reviewWithinHours: z.number(),
  submission: z
    .object({
      id: z.string(),
      /** draft, submitted or reviewed */
      status: z.string(),
      answers: z.record(z.string(), z.string()),
      files: z.array(programFileSchema),
      submittedAt: z.string().nullable(),
      feedback: z.string().nullable(),
      /** "Your focus for Week 4". */
      focusNext: z.string().nullable(),
      reviewerName: z.string().nullable(),
      reviewedAt: z.string().nullable(),
      updatedAt: z.string(),
    })
    .nullable(),
});

const quizOptionSchema = z.object({ key: z.string(), text: z.string() });

/** multiple_choice, true_false or short_answer (older quizzes send none: multiple choice). */
const questionTypeSchema = z.string().default('multiple_choice');

/**
 * The score and every answer reviewed (once submitted). With "answers after close", `correct`,
 * `correctAnswer` and `explanation` stay null until `answersShownAt`. Short answers come back as
 * `yourText` and are never marked (`correct` null).
 */
const quizResultSchema = z.object({
  correct: z.number(),
  total: z.number(),
  scorePercent: z.number(),
  passed: z.boolean(),
  quizAveragePercent: z.number().nullable(),
  submittedAt: z.string(),
  answersShownAt: z.string().nullish(),
  review: z.array(
    z.object({
      key: z.string(),
      type: questionTypeSchema,
      prompt: z.string(),
      yourAnswer: quizOptionSchema.nullish(),
      yourText: z.string().nullish(),
      correct: z.boolean().nullable(),
      correctAnswer: quizOptionSchema.nullable(),
      explanation: z.string().nullable(),
    }),
  ),
});

/** POST …/quizzes/:week/attempts, GET / POST /coaching/quiz-attempts/:id(/submit). */
export const quizAttemptSchema = z.object({
  attemptId: z.string(),
  week: z.number(),
  title: z.string(),
  passPercent: z.number(),
  total: z.number(),
  questions: z.array(
    z.object({
      key: z.string(),
      type: questionTypeSchema,
      points: z.number().optional(),
      prompt: z.string(),
      /** Empty for short answers. */
      options: z.array(quizOptionSchema).default([]),
    }),
  ),
  /** Their choice (an option key) or typed answer for each question so far, by key. */
  answers: z.record(z.string(), z.string()),
  startedAt: z.string(),
  /** The time limit runs out here; null when there's none. */
  endsAt: z.string().nullish(),
  submitted: z.boolean(),
  /** Missing when starting; null until submitted. */
  result: quizResultSchema.nullish(),
});

/** PUT /coaching/quiz-attempts/:id/answers */
export const quizAnswerSchema = z.object({
  answers: z.record(z.string(), z.string()),
  answered: z.number(),
  total: z.number(),
});

/** GET /coaching/sessions/:id: the class lobby (MT·05). */
export const classLobbySchema = classSessionSchema.extend({
  programTitle: z.string(),
  cohortName: z.string(),
  timeZone: z.string(),
  coach: z.object({ name: z.string(), title: z.string() }),
  /** `joined`: everyone who has come in so far. */
  classmates: z.object({ joined: z.number(), members: z.number() }),
  you: z.object({ attended: z.boolean(), rating: z.number().nullable() }),
  recorded: z.boolean(),
});

/** POST /coaching/sessions/:id/join: the Daily room and their token. */
export const classJoinSchema = z.object({
  roomUrl: z.string(),
  token: z.string(),
  expiresAt: z.string(),
});

/** POST /coaching/sessions/:id/replay: the private Vimeo player and where they left off. */
export const replayPlaySchema = z.object({
  sessionId: z.string(),
  title: z.string(),
  week: z.number(),
  playerUrl: z.string(),
  durationSeconds: z.number().nullable(),
  positionSeconds: z.number(),
  slides: programFileSchema.nullable(),
  transcriptAvailable: z.boolean(),
  availableUntil: z.string(),
});

/** GET /coaching/sessions/:id/transcript: "Dr. Dieter: …" lines. */
export const classTranscriptSchema = z.object({
  sessionId: z.string(),
  title: z.string(),
  text: z.string(),
});

/** GET / POST /coaching/waitlist: off it, or their place and the next cohort. */
export const waitlistSchema = z.object({
  onWaitlist: z.boolean(),
  position: z.number().nullish(),
  signupsOpenAt: z.string().nullish(),
  /** Waitlist members get to join first for this long. */
  priorityHours: z.number().nullish(),
  cohort: z.object({ id: z.string(), name: z.string(), startsOn: z.string() }).nullish(),
});

/** POST /coaching/calendar: every class, as a calendar subscription. */
export const calendarLinksSchema = z.object({
  webcalUrl: z.string(),
  googleUrl: z.string(),
  outlookUrl: z.string(),
});

/**
 * The health answers (GET / POST /coaching/screening). `flags` are the keys answered "yes", for
 * the care team; they never stop anyone joining (ryh-api, 2026-12-18).
 */
const screeningAnswerSchema = z.object({
  id: z.string(),
  answers: z.record(z.string(), z.boolean()),
  flags: z.array(z.string()),
  answeredAt: z.string(),
});

/** GET /coaching/screening: the yes/no questions, in order, and their latest answers. */
export const screeningSchema = z.object({
  questions: z.array(z.object({ key: z.string(), text: z.string() })),
  latest: screeningAnswerSchema.nullable(),
});

/** POST /coaching/screening → 201: the answer, and what to show next. */
export const screeningResultSchema = screeningAnswerSchema.extend({
  next: z.literal('choose_cohort'),
});

export type Cohort = z.infer<typeof cohortSchema>;
export type Hold = z.infer<typeof holdSchema>;
export type CoachingMe = z.infer<typeof coachingMeSchema>;
export type Enrolment = z.infer<typeof enrolmentSchema>;
export type ClassSession = z.infer<typeof classSessionSchema>;
export type ProgramWeek = z.infer<typeof programWeekSchema>;
export type WeekTask = z.infer<typeof weekTaskSchema>;
export type ScheduledClass = z.infer<typeof scheduleSchema>['sessions'][number];
export type Schedule = z.infer<typeof scheduleSchema>;
export type ComingUp = z.infer<typeof comingUpSchema>;
export type ProgramFile = z.infer<typeof programFileSchema>;
export type Assignment = z.infer<typeof assignmentListSchema>['assignments'][number];
export type AssignmentList = z.infer<typeof assignmentListSchema>;
export type Quiz = z.infer<typeof quizListSchema>['quizzes'][number];
export type QuizList = z.infer<typeof quizListSchema>;
export type Replay = z.infer<typeof replayListSchema>['replays'][number];
export type AssignmentDetail = z.infer<typeof assignmentDetailSchema>;
export type ClassLobby = z.infer<typeof classLobbySchema>;
export type ClassJoin = z.infer<typeof classJoinSchema>;
export type ReplayPlay = z.infer<typeof replayPlaySchema>;
export type QuizAttempt = z.infer<typeof quizAttemptSchema>;
export type QuizResult = z.infer<typeof quizResultSchema>;
export type ReplayList = z.infer<typeof replayListSchema>;
export type Waitlist = z.infer<typeof waitlistSchema>;
export type CalendarLinks = z.infer<typeof calendarLinksSchema>;
export type Screening = z.infer<typeof screeningSchema>;
export type ScreeningAnswer = z.infer<typeof screeningAnswerSchema>;
export type ScreeningResult = z.infer<typeof screeningResultSchema>;
