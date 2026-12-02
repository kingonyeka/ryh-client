import type { ComponentType } from 'react';

import {
  CalendarIcon,
  HomeIcon,
  MessageIcon,
  PlayCircleIcon,
  ReportIcon,
  type IconProps,
} from '@/components/ui/icons';

/** Where signed-out visitors to the portal, and people who log out, are sent. */
export const SIGNED_OUT_ROUTE = '/login';

export const HOME_ROUTE = '/home';

export type PortalTab = {
  label: string;
  icon: ComponentType<IconProps>;
  /** Only tabs with a page get a link; the rest show as disabled until their page exists. */
  href?: string;
};

/** D·00 / M·LI·06 main navigation. */
export const PORTAL_TABS: readonly PortalTab[] = [
  { label: 'Home', icon: HomeIcon, href: HOME_ROUTE },
  { label: 'Consultations', icon: CalendarIcon },
  { label: 'Learn', icon: PlayCircleIcon },
  { label: 'Reports', icon: ReportIcon },
  { label: 'Messages', icon: MessageIcon },
];
