import {
  BOOKING_STEPS,
  ORIGIN_PARAM,
  PROFILE_BOOKING_STEPS,
  PROFILE_ORIGIN,
  PROGRAM_STEPS,
} from './constants';

export type CheckoutSteps = { steps: readonly string[]; currentIndex: number };

type StepFlow = 'booking' | 'program';

// Which step each checkout page is on. A confirmation index equal to the step count marks
// every step done.
const STEP_BY_PATH: Record<string, { flow: StepFlow; index: number }> = {
  '/assessment/profile': { flow: 'booking', index: 0 },
  '/book': { flow: 'booking', index: 0 },
  '/book/time': { flow: 'booking', index: 1 },
  '/book/details': { flow: 'booking', index: 2 },
  '/book/payment': { flow: 'booking', index: 3 },
  '/checkout/complete': { flow: 'booking', index: 3 },
  '/checkout/cancelled': { flow: 'booking', index: 3 },
  '/enroll/cohort': { flow: 'program', index: 1 },
  '/enroll/payment': { flow: 'program', index: 3 },
  '/enroll/confirmed': { flow: 'program', index: PROGRAM_STEPS.length },
};

type SearchParams = { get: (name: string) => string | null };

/**
 * The stepper for a checkout page: its labels and the current step. The profile page always
 * starts from the profile; other booking pages do when the URL carries `?from=profile`.
 * Returns null for pages without a stepper.
 */
export function getCheckoutSteps(pathname: string, params: SearchParams): CheckoutSteps | null {
  const match = STEP_BY_PATH[pathname];
  if (!match) return null;

  if (match.flow === 'program') return { steps: PROGRAM_STEPS, currentIndex: match.index };

  const isFromProfile =
    pathname === '/assessment/profile' || params.get(ORIGIN_PARAM) === PROFILE_ORIGIN;
  return {
    steps: isFromProfile ? PROFILE_BOOKING_STEPS : BOOKING_STEPS,
    currentIndex: match.index,
  };
}
