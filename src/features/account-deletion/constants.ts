import type { SelectOption } from '@/components/ui/SelectField';

/** The API erases the account this long after it's confirmed ("30 days to change your mind"). */
export const DAYS_TO_CHANGE_MIND = 30;
/** The API's wait between codes, when it doesn't say. */
export const RESEND_WAIT_SECONDS = 30;
export const CODE_LENGTH = 6;

/** DA·04, in the log-in frame: the member is signed out by then. */
export const ACCOUNT_CLOSING_ROUTE = '/account-closing';

/** "Why are you leaving?": the reasons the API takes. */
export const REASON_OPTIONS = [
  { value: 'too_expensive', label: "It's too expensive" },
  { value: 'not_using', label: "I'm not using it" },
  { value: 'found_another', label: 'I found something else' },
  { value: 'privacy', label: 'Privacy concerns' },
  { value: 'reached_goals', label: 'I reached my goals' },
  { value: 'other', label: 'Another reason' },
] as const satisfies readonly SelectOption[];

export type DeletionReason = (typeof REASON_OPTIONS)[number]['value'];
