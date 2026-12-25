import { FROM_PARAM } from '@/lib/next-path';

export const HELP_HREF = '/contact';
export const BOOK_HREF = '/book';
/** `?only=consultations`: Choose with the consultations alone ("Book a consultation" buttons). */
export const ONLY_PARAM = 'only';
export const CONSULTATIONS_ONLY = 'consultations';
export const BOOK_CONSULTATION_HREF = `${BOOK_HREF}?${ONLY_PARAM}=${CONSULTATIONS_ONLY}`;

export const FOOTER_COPYRIGHT = '© Reclaim Your Health';
export const FOOTER_TAGLINE = 'Education for your everyday wellbeing';

/** `?from=profile` marks a booking that started from the assessment profile. */
export const ORIGIN_PARAM = FROM_PARAM;
export const PROFILE_ORIGIN = 'profile';
/** `?option=` is what's picked on Choose (S1): fit, strategy, reset, course or masterclass. */
export const OPTION_PARAM = 'option';

// Step labels change with where the visitor started (flow.md "Shared across screens").
export const PROFILE_BOOKING_STEPS = ['Consultation', 'Time', 'Details', 'Payment'] as const;
export const BOOKING_STEPS = ['Choose', 'Time', 'Details', 'Payment'] as const;
export const PROGRAM_STEPS = ['Choose', 'Cohort', 'Details', 'Payment'] as const;
export const COURSE_STEPS = ['Choose', 'Details', 'Payment'] as const;
