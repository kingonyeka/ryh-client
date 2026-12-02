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
