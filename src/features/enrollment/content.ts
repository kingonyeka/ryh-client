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
export const SIGN_UP_FIRST = `/signup?next=${encodeURIComponent(ENROLL_ROUTES.cohort)}`;

export const BACK_TO_OPTIONS = '/book?option=reset';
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
export const safetyStepHref = (step: string) =>
  `${ENROLL_ROUTES.check}?${SAFETY_STEP_PARAM}=${encodeURIComponent(step)}`;
/** Members who already have an account come back to the check. */
export const LOG_IN_FIRST = `/login?next=${encodeURIComponent(ENROLL_ROUTES.check)}`;

// The safety check (SC2·01–08).
export const SAFETY_CHECK = {
  badge: 'About 1 minute',
  title: 'Before you start: a quick safety check',
  lead: 'Your answers help Dr. Dieter check the 12-week program is safe for you.',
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
      title: "A yes doesn't close the door",
      detail: "If something needs a chat, we'll set up a short call first.",
    },
  ],
  start: 'Start safety check',
  sexHint: 'Answer with your sex assigned at birth, so we ask the right health questions.',
  unsureHint: 'Not sure? Pick "Yes". Dr. Dieter will go through it with you.',
  yesTitle: 'Thanks for telling us',
  yesMore:
    'A yes means Dr. Dieter needs to talk with you before you join a cohort. Please answer the other questions too, so he has the full picture.',
  yesLast:
    'A yes means Dr. Dieter needs to talk with you before you join a cohort. Continue to see what happens next.',
  talkFirst: 'Rather talk first? Book a consultation',
  submitting: 'Checking your answers…',
  loading: 'Loading the safety check',
  loadError: "We couldn't load the safety check",
  submitError: "Your answers weren't sent",
  tryAgainHint: 'Please check your connection and try again.',
  passedTitle: "You're good to go",
  passedBody: 'Nothing in your answers stops you joining. Next, pick your start date.',
  pickDate: 'Pick your start date',
  signUpNote: "You'll create your account first. It takes a minute.",
  notEligibleTitle: "Let's talk first",
  notEligibleBody:
    'You answered yes to a safety question. Dr. Dieter needs to speak with you before you join a cohort.',
  creditNote: 'If you join within 90 days, what you pay for the call comes off the program.',
  book: 'Book a consultation',
  change: 'Change my answers',
} as const;
