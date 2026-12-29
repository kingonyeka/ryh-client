import { BOOK_CONSULTATION_HREF } from '@/features/checkout';

import type { ComponentType } from 'react';

import {
  CalendarIcon,
  HomeIcon,
  MessageIcon,
  PlayCircleIcon,
  ReportIcon,
  type IconProps,
} from '@/components/ui/icons';
import type { TourTarget } from '@/features/tour';

export const HOME_ROUTE = '/home';

export const PROFILE_ROUTE = '/profile';

export type PortalTab = {
  label: string;
  /** Lit up by the product tour. */
  tourTarget?: TourTarget;
  icon: ComponentType<IconProps>;
  /** Only tabs with a page get a link; the rest show as disabled until their page exists. */
  href?: string;
  /** Other pages that belong to the tab: certificates are part of Learn (CT·01). */
  alsoUnder?: readonly string[];
};

/** D·00 / M·LI·06 main navigation. */
export const PORTAL_TABS: readonly PortalTab[] = [
  { label: 'Home', icon: HomeIcon, href: HOME_ROUTE },
  { label: 'Consultations', icon: CalendarIcon, href: '/consultations' },
  {
    label: 'Learn',
    icon: PlayCircleIcon,
    href: '/learn',
    tourTarget: 'tab-learn',
    alsoUnder: ['/certificates'],
  },
  { label: 'Reports', icon: ReportIcon, href: '/reports', tourTarget: 'tab-reports' },
  { label: 'Messages', icon: MessageIcon, href: '/messages' },
];

/** The tour describes Learn as it will be once its tab has a page. */
export const IS_LEARN_LIVE = PORTAL_TABS.some(
  ({ tourTarget, href }) => tourTarget === 'tab-learn' && href !== undefined,
);

/** D·00 hero: what the free assessment involves. */
export const ASSESSMENT_STEPS = [
  { number: 1, title: 'Answer 12 questions', description: 'About 2 minutes' },
  { number: 2, title: 'See your metabolic profile', description: 'Your level and what drives it' },
  { number: 3, title: 'Get a recommendation', description: 'Consultation or course, your choice' },
] as const;

/** Where the home page's actions go. */
export const PORTAL_ACTIONS = {
  assessment: '/assessment',
  /** Consultations alone, not the program or courses (newest fixes). */
  book: BOOK_CONSULTATION_HREF,
  courses: '/learn',
  program: '/coaching',
  payments: '/profile/payments',
  calendar: '/calendar',
  notes: '/notes',
  weight: '/progress/weight',
  assessmentReport: '/reports/assessment',
  messages: '/messages',
} as const;

/** The program's own pages: its class lobby, dashboard (Learn's coaching tab) and weekly lessons. */
type UpcomingPage = 'program' | 'programLesson';

/**
 * Pages the next dashboard batches build (references/dashboard/plan.md). Until one has a path
 * here, its buttons show as "coming soon".
 */
export const UPCOMING_PAGES: Partial<Record<UpcomingPage, string>> = {
  program: '/learn/coaching',
};
