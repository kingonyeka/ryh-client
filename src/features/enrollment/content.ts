import { safeNextPath, withFrom } from '@/lib/next-path';

// S3–S6 copy that isn't from the API.

export const PROGRAM_SLUG = '12-week-reset';

export const ENROLL_ROUTES = {
  /** The safety check, before the start dates (SC2). */
  check: '/enroll/check',
  cohort: '/enroll/cohort',
  payment: '/enroll/payment',
  confirmed: '/enroll/confirmed',
} as const;

/** Signed-out people sign up (with a log-in option) and come back here (flow decision). */
export const signUpFirstHref = (from?: string | null) =>
  `/signup?next=${encodeURIComponent(withFrom(ENROLL_ROUTES.cohort, from))}`;
export const SIGN_UP_FIRST = signUpFirstHref();

/** Back when the flow wasn't opened from another page: the program on Choose (checkout). */
export const BACK_TO_OPTIONS = '/book?option=reset';
/** The start dates' Back: "Back to options" goes to Choose; any other page is plain "Back". */
export const BACK_LABELS = { options: 'Back to options', page: 'Back' } as const;
const ENROLL_PREFIX = '/enroll';

/**
 * `?from=`: the page that opened the check or the start dates, for their Back. Only a page on
 * this site outside enrollment, so Back can't leave the site or land on a page that sends
 * people straight back here.
 */
export function enrollOrigin(raw: string | null | undefined) {
  const path = safeNextPath(raw);
  if (!path) return null;
  const pathname = path.split(/[?#]/)[0];
  if (pathname === ENROLL_PREFIX || pathname?.startsWith(`${ENROLL_PREFIX}/`)) return null;
  return path;
}
/** CE·04 "Go to my dashboard": the program's own page, Learn's coaching tab. */
export const DASHBOARD_HREF = '/learn/coaching';

/** "Few places left": the chip turns orange (S3 draws "4 of 15" in orange, "9 of 15" grey). */
export const FEW_PLACES = 5;

export const INCLUDED = [
  '12 weekly live group sessions with Dr. Dieter',
  'The Complete Course: all 13 modules, free',
  'A 1-to-1 kickoff review of your history',
  'Replays of every session, if you miss one',
  'Weekly check-ins and a private member group',
] as const;

export const REFUND_NOTE = 'Full refund up to 7 days before you start';

/** Any "yes" in the safety check: a Fit Consultation first (booking's /book/time?type=fit). */
export const CONSULTATION_FIRST_HREF = '/book/time?type=fit';

/** Which question is on screen (SC2·02–08). */
export const SAFETY_STEP_PARAM = 'step';
export const safetyStepHref = (step: string, from?: string | null) =>
  withFrom(`${ENROLL_ROUTES.check}?${SAFETY_STEP_PARAM}=${encodeURIComponent(step)}`, from);
/** Members who already have an account come back to the check. */
export const logInFirstHref = (from?: string | null) =>
  `/login?next=${encodeURIComponent(withFrom(ENROLL_ROUTES.check, from))}`;

// "A few things about you" (SC2·01–08). Renamed from the safety check, and a "yes" no longer stops
// anyone: Dr. Dieter reads the answers to tailor the program (feedback round 5).
export const SAFETY_CHECK = {
  badge: 'About 1 minute',
  title: 'Before you start: a few things about you',
  lead: 'Your answers help Dr. Dieter tailor the 12-week program to you.',
  points: [
    {
      id: 'questions',
      title: '4 or 5 short questions',
      detail: 'Sex, age, eating history and recent surgery, plus pregnancy if it applies',
    },
    {
      id: 'privacy',
      // Drawn as "Private & HIPAA-protected": no HIPAA claims (user, 2026-12-12).
      title: 'Private & secure',
      detail: "Only Dr. Dieter's clinical team sees your answers.",
    },
    {
      id: 'doctor',
      title: 'Nothing here stops you joining',
      detail: 'Dr. Dieter reads your answers before your first class, to shape it around you.',
    },
  ],
  start: 'Answer the questions',
  sexHint: 'Answer with your sex assigned at birth, so we ask the right health questions.',
  unsureHint: 'Not sure? Pick "Yes". Dr. Dieter will go through it with you.',
  yesTitle: 'Thanks for telling us',
  yesMore:
    'Dr. Dieter will take this into account when he plans your weeks. Please answer the other questions too, so he has the full picture.',
  yesLast:
    'Dr. Dieter will take this into account when he plans your weeks. Continue to pick your start date.',
  talkFirst: 'Rather talk first? Book a consultation',
  submitting: 'Saving your answers…',
  loading: 'Loading the questions',
  loadError: "We couldn't load the questions",
  submitError: "Your answers weren't sent",
  tryAgainHint: 'Please check your connection and try again.',
  passedTitle: "You're all set",
  passedBody:
    'Thanks. Dr. Dieter will read your answers before your first class. Next, pick your start date.',
  pickDate: 'Pick your start date',
  signUpNote: "You'll create your account first. It takes a minute.",
  change: 'Change my answers',
} as const;
