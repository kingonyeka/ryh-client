import type { NumberedListItem } from '@/components/ui/NumberedList';

export const LOGIN_ROUTES = {
  login: '/login',
  linkSent: '/login/link-sent',
  forgotPassword: '/forgot-password',
} as const;

/** The API refuses a new sign-in link within 45 s of the last one (resend_too_soon). */
export const LINK_RESEND_WAIT_SECONDS = 45;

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
