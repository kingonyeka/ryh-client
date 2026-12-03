import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

// Only the neutral tone is designed so far (NT·02 "Required").
const TONE_CLASSES = {
  neutral: 'bg-surface text-muted',
} as const;

export type BadgeTone = keyof typeof TONE_CLASSES;

type BadgeProps = {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
};

/** A short status label next to a title. */
export function Badge({ tone = 'neutral', children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md p-2 text-caption whitespace-nowrap',
        TONE_CLASSES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
