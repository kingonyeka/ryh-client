export const SIGNUP_ROUTES = {
  details: '/signup',
  verify: '/signup/verify',
  password: '/signup/password',
  done: '/signup/done',
} as const;

/** Where a new account lands after sign-up (the patient portal home). */
export const DASHBOARD_ROUTE = '/home';

// Pages outside this flow that the sign-up screens link to (not built yet).
export const AUTH_LINKS = {
  login: '/login',
  terms: '/terms',
  privacy: '/privacy',
} as const;

export const SIGNUP_STEPS = [
  { number: '01', title: 'Your details', description: 'Name, email and mobile number.' },
  { number: '02', title: "Verify it's you", description: 'Enter the 6-digit code we send you.' },
  {
    number: '03',
    title: 'Create a password',
    description: "Then you're straight into your dashboard.",
  },
] as const;

export const RESEND_COOLDOWN_SECONDS = 30;

/** Route segment under /signup → index into SIGNUP_STEPS. The final "done" screen keeps step 3. */
export const STEP_INDEX_BY_SEGMENT: Record<string, number> = {
  verify: 1,
  password: 2,
  done: 2,
};
