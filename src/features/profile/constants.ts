import { BellIcon, LockIcon, UserIcon, WalletIcon } from '@/components/ui/icons';
import type { TabLink } from '@/components/ui/TabLinks';

export const PROFILE_ROUTES = {
  profile: '/profile',
  notifications: '/profile/notifications',
  security: '/profile/security',
  payments: '/profile/payments',
} as const;

/** P2·45 tab bar: one page per tab. */
export const PROFILE_TABS: readonly TabLink[] = [
  { href: PROFILE_ROUTES.profile, label: 'Profile', icon: UserIcon },
  { href: PROFILE_ROUTES.notifications, label: 'Notifications', icon: BellIcon },
  { href: PROFILE_ROUTES.security, label: 'Security', icon: LockIcon },
  { href: PROFILE_ROUTES.payments, label: 'Payments & receipts', icon: WalletIcon },
];

/** What the toast after a photo change says; both offer Undo (PF·01b). */
export type PhotoToast = { title: string; description: string };

export const PHOTO_UPDATED_TOAST: PhotoToast = {
  title: 'Profile photo updated',
  description: 'Your care team will see it on your next visit.',
};

// Not designed: same pattern as PF·01b.
export const PHOTO_REMOVED_TOAST: PhotoToast = {
  title: 'Profile photo removed',
  description: 'Your initial shows instead.',
};

export const NOTIFICATION_CHANNELS = [
  { key: 'email', label: 'Email' },
  { key: 'sms', label: 'SMS' },
  { key: 'inApp', label: 'In-app' },
] as const;

export type ChannelKey = (typeof NOTIFICATION_CHANNELS)[number]['key'];

/** NT·02 rows, in order. A topic the API doesn't return isn't shown. */
export const NOTIFICATION_TOPICS = [
  {
    key: 'visitReminders',
    title: 'Visit reminders',
    description: '1 day and 1 hour before each consultation',
  },
  {
    key: 'reportsAndResults',
    title: 'Reports and test results',
    description: 'When Dr. Dieter approves a report or adds results',
  },
  {
    key: 'planReminders',
    title: 'Plan reminders',
    description: 'Daily to-dos you added to your plan',
  },
  {
    key: 'consultationTeamMessages',
    title: 'Messages from your care team',
    description: "Replies from Dr. Dieter's team",
  },
  {
    key: 'courseUpdates',
    title: 'Course updates',
    description: 'New lessons, quizzes and certificates',
  },
  {
    key: 'paymentsAndReceipts',
    title: 'Payments and receipts',
    description: 'Receipts and failed payments',
  },
  {
    key: 'newsAndOffers',
    title: 'News and offers',
    description: 'Programs, events and discounts',
  },
] as const;

export const PREFERENCES_SAVED_TOAST = {
  title: 'Notification preferences saved',
  description: 'Changes apply to your next reminder.',
};

// Not designed: same pattern as NT·02b.
export const PREFERENCES_RESET_TOAST = {
  title: 'Notification preferences reset',
  description: "You're back to the recommended settings.",
};
