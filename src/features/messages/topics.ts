import type { ComponentType } from 'react';

import {
  HeartPulseIcon,
  PlayCircleIcon,
  UsersIcon,
  WalletIcon,
  type IconProps,
} from '@/components/ui/icons';

/** What a conversation can be about (the API's topics), in the order New message lists them. */
export const TOPICS = ['consultation', 'billing', 'coaching', 'course', 'general'] as const;
export type Topic = (typeof TOPICS)[number];

type TopicView = {
  /** In New message. */
  option: string;
  /** Who it's with, in the inbox. */
  title: string;
  about: string;
  /** Dr. Dieter's photo when there's no icon. */
  icon?: ComponentType<IconProps>;
  tile: string;
};

const TOPIC_VIEWS: Record<Topic, TopicView> = {
  consultation: {
    option: 'My consultation or report',
    title: 'Dr. Dieter & care team',
    about: 'Your consultation',
    tile: '',
  },
  billing: {
    option: 'Payments and receipts',
    title: 'Billing',
    about: 'Payments & receipts',
    icon: WalletIcon,
    tile: 'bg-success-300 text-heading',
  },
  coaching: {
    option: 'The 12-week program',
    title: 'Coaching team',
    about: 'The 12-week program',
    icon: UsersIcon,
    tile: 'bg-info-50 text-info-700',
  },
  course: {
    option: 'My courses',
    title: 'Course support',
    about: 'Your courses',
    icon: PlayCircleIcon,
    tile: 'bg-warning-50 text-warning-800',
  },
  general: {
    option: 'Something else',
    title: 'Care team',
    about: 'General question',
    icon: HeartPulseIcon,
    tile: 'bg-orange-100 text-orange-700',
  },
};

export const isTopic = (value: string | null | undefined): value is Topic =>
  (TOPICS as readonly (string | null | undefined)[]).includes(value);

export const TOPIC_OPTIONS = TOPICS.map((value) => ({
  value,
  label: TOPIC_VIEWS[value].option,
}));

/** How a conversation is shown; its subject, when the care team gave one, says what it's about. */
export function topicView({ topic, subject }: { topic: string; subject?: string | null }) {
  const view = TOPIC_VIEWS[isTopic(topic) ? topic : 'general'];
  return { ...view, about: subject || view.about };
}
