import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

// NT·02 "Required" (neutral), PY·01 "Included" (subtle), "Paid" (success), "Failed" (error).
const TONE_CLASSES = {
  neutral: 'bg-surface text-muted',
  subtle: 'bg-slate-100 text-muted',
  success: 'bg-success-subtle text-success-strong',
  error: 'bg-error-subtle text-error-strong',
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
