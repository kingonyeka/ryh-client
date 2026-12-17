import type { ComponentType } from 'react';

import {
  CalendarIcon,
  PlaySquareIcon,
  ReportIcon,
  UsersIcon,
  VideoIcon,
  type IconProps,
} from '@/components/ui/icons';

import type { TourTarget } from './targets';

export const WELCOME = {
  chip: 'Takes about 1 minute',
  body: 'Here is a quick look at where everything lives, so you can get the most from your plan with Dr. Dieter.',
  start: 'Start the tour',
  skip: 'Skip for now',
} as const;

type TourStep = {
  id: string;
  /** In the list on the welcome. */
  area: string;
  areaDetail: string;
  icon: ComponentType<IconProps>;
  /** In "You're all set!". */
  chip: string;
  /** Over the title of its step. */
  eyebrow: string;
  title: string;
  body: string;
  /** What it lights up: the first of these on the page. */
  targets: readonly TourTarget[];
};

type TourContext = {
  /** The Learn tab has a page. Until then the tour says it's coming instead of sending people there. */
  isLearnLive: boolean;
  /** Below 1200px the menu button is only the picture. */
  isWide: boolean;
};

const menuHint = (isWide: boolean) => (isWide ? 'Click your name' : 'Tap your picture');

/** Where to find the tour again. */
export const replayHint = (isWide: boolean) =>
  `You can replay it anytime: ${menuHint(isWide).toLowerCase()}, then Help & tour.`;

/** TR·01 to TR·05. */
export function tourSteps({ isLearnLive, isWide }: TourContext): readonly TourStep[] {
  return [
    {
      id: 'consultations',
      area: 'Consultations',
      areaDetail: 'Join video visits, reschedule and read your plan',
      icon: VideoIcon,
      chip: 'Consultations',
      eyebrow: 'Consultations',
      title: 'Your consultations',
      body: 'Your next video visit with Dr. Dieter lives here. Join the call, add it to your calendar or reschedule. Past visits and plans are under Consultations.',
      targets: ['next-visit', 'consultations-card'],
    },
    {
      id: 'courses',
      area: 'Courses',
      areaDetail: isLearnLive
        ? 'Learn at your own pace, with notes and a certificate'
        : 'Short video lessons, opening here soon',
      icon: PlaySquareIcon,
      chip: 'Courses',
      eyebrow: 'Courses',
      title: 'Learn at your own pace',
      body: isLearnLive
        ? 'Short video lessons on metabolism, meal timing, movement and sleep. Take notes as you watch and earn a certificate when you finish.'
        : 'Short video lessons on metabolism, meal timing, movement and sleep. They open here soon.',
      targets: ['tab-learn'],
    },
    {
      id: 'coaching',
      area: 'Coaching',
      areaDetail: 'A live 12-week program in a small group',
      icon: UsersIcon,
      chip: 'Coaching',
      eyebrow: 'Coaching',
      title: '12-week coaching with Dr. Dieter',
      body: `Join a small group of up to 15 people for live weekly classes, assignments and quizzes. ${
        isLearnLive
          ? 'Coaching shows up under Learn once you join.'
          : 'Your classes and deadlines show up here on Home once you join.'
      }`,
      targets: ['program-card', 'course-card', 'courses-card'],
    },
    {
      id: 'calendar',
      area: 'My calendar',
      areaDetail: 'Visits, live classes and due dates in one place',
      icon: CalendarIcon,
      chip: 'Calendar',
      eyebrow: 'Calendar',
      title: 'Everything on one calendar',
      body: `Consultations, live classes and due dates in one view. ${menuHint(isWide)}, then My Calendar. You can also sync it to Google, Apple or Outlook.`,
      targets: ['user-menu'],
    },
    {
      id: 'reports',
      area: 'Reports',
      areaDetail: 'Your assessment and every consultation report',
      icon: ReportIcon,
      chip: 'Reports',
      eyebrow: 'Records',
      title: 'Your health records',
      body: 'Your assessment profile and every consultation report are kept in Reports. Download a PDF or share it with your doctor at any time.',
      targets: ['tab-reports'],
    },
  ];
}
