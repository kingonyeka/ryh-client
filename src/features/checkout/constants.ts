export const HELP_HREF = '/contact';
export const BOOK_HREF = '/book';

export const FOOTER_COPYRIGHT = '© Reclaim Your Health';
export const FOOTER_TAGLINE = 'Education for your everyday wellbeing';

/** `?from=profile` marks a booking that started from the assessment profile. */
export const ORIGIN_PARAM = 'from';
export const PROFILE_ORIGIN = 'profile';

// Step labels change with where the visitor started (flow.md "Shared across screens").
export const PROFILE_BOOKING_STEPS = ['Consultation', 'Time', 'Details', 'Payment'] as const;
export const BOOKING_STEPS = ['Choose', 'Time', 'Details', 'Payment'] as const;
export const PROGRAM_STEPS = ['Choose', 'Cohort', 'Details', 'Payment'] as const;
