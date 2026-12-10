// S3–S6 copy that isn't from the API.

export const PROGRAM_SLUG = '12-week-reset';

export const ENROLL_ROUTES = {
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
