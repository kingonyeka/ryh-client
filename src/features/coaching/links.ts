import { LEARN_HREFS } from '@/features/learning';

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
  /** The safety check comes before the start dates (built: /enroll). */
  join: '/enroll/check',
  assessment: '/assessment',
  /** The 30-min Fit Consultation (CE·05 "Book a call"). */
  consultation: '/book/time?type=fit',
  payments: '/profile/payments',
} as const;

/**
 * Pages the next coaching parts build (references/Coaching/plan.md). Until one is here, its
 * buttons show as "coming soon", so nothing leads to a missing page.
 */
export const LATER_PAGES: {
  liveClass?: (sessionId: string) => string;
  replay?: (sessionId: string) => string;
  assignment?: (week: number) => string;
  quiz?: (week: number) => string;
  /** No cohort chat in the API yet (asked of the backend). */
  cohortChat?: string;
} = {};
