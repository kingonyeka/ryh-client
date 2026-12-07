import type { NumberedListItem } from '@/components/ui/NumberedList';

export const LOGIN_ROUTES = {
  login: '/login',
  linkSent: '/login/link-sent',
  forgotPassword: '/forgot-password',
  resetLinkSent: '/forgot-password/sent',
  /** Where the emailed sign-in link lands (identity's link format). */
  signInLink: '/auth/sign-in-link',
} as const;

/**
 * Wait before "Resend link" works again when the server doesn't say (it refuses a new sign-in
 * link within 45 s of the last one: resend_too_soon).
 */
export const RESEND_WAIT_SECONDS = 45;

/** "Log in" at the start of the log-in breadcrumbs, linking back to the log-in screen. */
export const LOG_IN_CRUMB = { label: 'Log in', href: LOGIN_ROUTES.login } as const;

/** Where a successful log in lands (the patient portal home). */
export const HOME_ROUTE = '/home';

/** Where "Create an account" goes (the sign-up flow). */
export const SIGNUP_ROUTE = '/signup';

/** "Waiting for you inside" on the log-in side panel (LI·01). */
export const LOGIN_PANEL_ITEMS: readonly NumberedListItem[] = [
  {
    number: '01',
    title: 'Your next consultation',
    description: 'Join, reschedule or prepare for your visit.',
  },
  {
    number: '02',
    title: 'Reports and test results',
    description: 'Approved by Dr. Dieter, ready to read.',
  },
  { number: '03', title: 'Your plan and courses', description: 'Pick up where you left off.' },
];
