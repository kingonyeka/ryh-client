// S3–S6 copy that isn't from the API.

export const PROGRAM_SLUG = '12-week-reset';

export const ENROLL_ROUTES = {
  /** "Before you start": the safety check, before the start dates (not designed). */
  check: '/enroll/check',
  cohort: '/enroll/cohort',
  payment: '/enroll/payment',
  confirmed: '/enroll/confirmed',
} as const;

/** Signed-out people sign up (with a log-in option) and come back here (flow decision). */
export const SIGN_UP_FIRST = `/signup?next=${encodeURIComponent(ENROLL_ROUTES.cohort)}`;

export const BACK_TO_OPTIONS = '/book?option=reset';
export const DASHBOARD_HREF = '/home';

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

// "Before you start" (not designed; the API calls it the safety check).
export const SAFETY_CHECK = {
  title: 'Before you start',
  intro:
    'Four quick questions to check the program is safe for you. Only Dr. Dieter and the care team see your answers.',
  yes: 'Yes',
  no: 'No',
  submit: 'Continue',
  submitting: 'Checking your answers…',
  loading: 'Loading the questions',
  loadError: "We couldn't load the questions",
  submitError: "Your answers weren't sent",
  tryAgainHint: 'Please check your connection and try again.',
  notEligibleTitle: "Let's talk first",
  notEligibleBody:
    'From your answers, Dr. Dieter would like to see you on a call before you join the program. A Fit Consultation is 30 minutes on video, and he will tell you what is safe for you.',
  book: 'Book a Fit Consultation',
  change: 'Change my answers',
} as const;
