import type { ComponentType } from 'react';

import {
  BarChartIcon,
  ReportIcon,
  StethoscopeIcon,
  VideoIcon,
  type IconProps,
} from '@/components/ui/icons';

import type { EventKind } from './events';

type EventStyle = {
  /** The legend. */
  label: string;
  icon: ComponentType<IconProps>;
  /** Background and text together. */
  box: string;
  dot: string;
};

/** MT·04's colour for each kind. The kind is always written too, never shown by colour alone. */
export const EVENT_STYLES: Record<EventKind, EventStyle> = {
  class: {
    label: 'Live class',
    icon: VideoIcon,
    box: 'bg-error-100 text-error-800',
    dot: 'bg-error-800',
  },
  assignment: {
    label: 'Assignment due',
    icon: ReportIcon,
    box: 'bg-orange-100 text-orange-800',
    dot: 'bg-orange-800',
  },
  quiz: { label: 'Quiz', icon: BarChartIcon, box: 'bg-info-50 text-info-700', dot: 'bg-info-700' },
  consultation: {
    label: 'Consultation',
    icon: StethoscopeIcon,
    box: 'bg-success-50 text-success-800',
    dot: 'bg-success-800',
  },
  welcome: {
    label: 'Welcome call',
    icon: VideoIcon,
    box: 'bg-warning-50 text-warning-800',
    dot: 'bg-warning-800',
  },
};

export const EVENT_KINDS = Object.keys(EVENT_STYLES) as EventKind[];
