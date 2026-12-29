import type { ComponentType } from 'react';

import { MessageIcon, UserIcon, UsersIcon, VideoIcon, type IconProps } from '@/components/ui/icons';

import type { NoteSource } from './types';

type SourceStyle = {
  label: string;
  icon: ComponentType<IconProps>;
  /** Icon tiles, and the tags with a time. */
  colours: string;
};

export const SOURCE_STYLES: Record<NoteSource, SourceStyle> = {
  courses: { label: 'Courses', icon: VideoIcon, colours: 'bg-accent-subtle text-accent' },
  consultations: { label: 'Consultations', icon: MessageIcon, colours: 'bg-surface text-heading' },
  classes: {
    label: 'Coaching classes',
    icon: UsersIcon,
    colours: 'bg-success-50 text-success-800',
  },
  personal: { label: 'Just for me', icon: UserIcon, colours: 'bg-surface text-heading' },
};

export const ACCENT_LINK_CLASSES =
  'press rounded-sm text-caption font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';
