import type { ComponentType } from 'react';

import {
  CalendarIcon,
  HomeIcon,
  MessageIcon,
  PlayCircleIcon,
  ReportIcon,
  type IconProps,
} from '@/components/ui/icons';

export const HOME_ROUTE = '/home';

export const PROFILE_ROUTE = '/profile';

export type PortalTab = {
  label: string;
  icon: ComponentType<IconProps>;
  /** Only tabs with a page get a link; the rest show as disabled until their page exists. */
  href?: string;
};

/** D·00 / M·LI·06 main navigation. */
export const PORTAL_TABS: readonly PortalTab[] = [
  { label: 'Home', icon: HomeIcon, href: HOME_ROUTE },
  { label: 'Consultations', icon: CalendarIcon, href: '/consultations' },
  { label: 'Learn', icon: PlayCircleIcon },
  { label: 'Reports', icon: ReportIcon },
  { label: 'Messages', icon: MessageIcon },
];

/** D·00 hero: what the free assessment involves. */
export const ASSESSMENT_STEPS = [
  { number: 1, title: 'Answer 12 questions', description: 'About 2 minutes' },
  { number: 2, title: 'See your metabolic profile', description: 'Your level and what drives it' },
  { number: 3, title: 'Get a recommendation', description: 'Consultation or course, your choice' },
] as const;

// TODO(catalogue): load starting prices from the catalogue API once it exists. D·00's values,
// in USD cents so they format like every other amount.
export const CONSULTATION_FROM_CENTS = 14_900;
export const COURSE_FROM_CENTS = 9_700;
export const PRICE_CURRENCY = 'USD';

/** Where the home page's actions go (flow decision; courses go to the courses page for now). */
export const PORTAL_ACTIONS = {
  assessment: '/assessment',
  book: '/book',
  courses: '/courses',
  program: '/coaching',
  payments: '/profile/payments',
  calendar: '/calendar',
} as const;

type UpcomingPage = 'visit' | 'reschedule' | 'liveClass' | 'course' | 'lesson' | 'assessmentReport';

/**
 * Pages the next dashboard batches build (references/dashboard/plan.md). Until one has a path
 * here, its buttons show as "coming soon".
 */
export const UPCOMING_PAGES: Partial<Record<UpcomingPage, string>> = {};
