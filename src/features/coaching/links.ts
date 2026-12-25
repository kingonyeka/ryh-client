import { classHref, LEARN_HREFS } from '@/features/learning';
import { withFrom } from '@/lib/next-path';

const BASE = LEARN_HREFS.coaching;

/** The coaching area's tabs (MT·02, MT·03, MT·12–17), each its own address. */
export const COACHING_TABS = [
  { label: 'Overview', href: BASE },
  { label: 'Schedule', href: `${BASE}/schedule` },
  { label: 'Assignments', href: `${BASE}/assignments` },
  { label: 'Quizzes', href: `${BASE}/quizzes` },
  { label: 'Replays', href: `${BASE}/replays` },
] as const;

export const COACHING_HREFS = {
  overview: BASE,
  schedule: `${BASE}/schedule`,
  assignments: `${BASE}/assignments`,
  quizzes: `${BASE}/quizzes`,
  replays: `${BASE}/replays`,
  /** The marketing page's 12 modules ("See a sample week", CE·01). */
  sampleWeek: '/coaching#modules',
  /** The safety check comes before the start dates (built: /enroll); its Back returns here. */
  join: withFrom('/enroll/check', BASE),
  assessment: '/assessment',
  /** The 30-min Fit Consultation (CE·05 "Book a call"). */
  consultation: '/book/time?type=fit',
  payments: '/profile/payments',
} as const;

/** `?attempt=`: a finished quiz attempt to review (MT·14 "Review answers"). */
export const ATTEMPT_PARAM = 'attempt';

const MAX_WEEK = 12;

/** "3" → 3; anything that isn't a program week → undefined (a 404). */
export function weekOf(value: string) {
  const week = Number(value);
  return Number.isInteger(week) && week >= 1 && week <= MAX_WEEK ? week : undefined;
}

export const assignmentHref = (week: number) => `${BASE}/assignments/${week}`;

const segment = (id: string) => encodeURIComponent(id);

/** The class lobby, then the class (MT·05, MT·06). */
export { classHref };

/** After the class (MT·07). */
export const classEndedHref = (sessionId: string) => `${classHref(sessionId)}/ended`;

export const replayHref = (sessionId: string) => `${BASE}/replays/${segment(sessionId)}`;

export const quizHref = (week: number, attemptId?: string) =>
  attemptId
    ? `${BASE}/quizzes/${week}?${new URLSearchParams({ [ATTEMPT_PARAM]: attemptId })}`
    : `${BASE}/quizzes/${week}`;

/**
 * Pages the next coaching parts build (references/Coaching/plan.md). Until one is here, its
 * buttons show as "coming soon", so nothing leads to a missing page.
 */
export const LATER_PAGES: {
  liveClass?: (sessionId: string) => string;
  replay?: (sessionId: string) => string;
  assignment?: (week: number) => string;
  quiz?: (week: number, attemptId?: string) => string;
  /** No cohort chat in the API yet (asked of the backend). */
  cohortChat?: string;
} = { assignment: assignmentHref, quiz: quizHref, liveClass: classHref, replay: replayHref };
