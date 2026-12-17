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
  { label: 'Reports', icon: ReportIcon, href: '/reports' },
  { label: 'Messages', icon: MessageIcon, href: '/messages' },
];

/** D·00 hero: what the free assessment involves. */
export const ASSESSMENT_STEPS = [
  { number: 1, title: 'Answer 12 questions', description: 'About 2 minutes' },
  { number: 2, title: 'See your metabolic profile', description: 'Your level and what drives it' },
  { number: 3, title: 'Get a recommendation', description: 'Consultation or course, your choice' },
] as const;

/** Where the home page's actions go (flow decision; courses go to the courses page for now). */
export const PORTAL_ACTIONS = {
  assessment: '/assessment',
  book: '/book',
  courses: '/courses',
  program: '/coaching',
  payments: '/profile/payments',
  calendar: '/calendar',
  assessmentReport: '/reports/assessment',
  messages: '/messages',
} as const;

type UpcomingPage = 'liveClass' | 'course' | 'lesson';

/**
 * Pages the next dashboard batches build (references/dashboard/plan.md). Until one has a path
 * here, its buttons show as "coming soon".
 */
export const UPCOMING_PAGES: Partial<Record<UpcomingPage, string>> = {};
