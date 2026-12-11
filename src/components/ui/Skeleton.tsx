import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

/** Where the skeleton sits: on a card (default), on the page background, or on a navy panel. */
export type SkeletonTone = 'card' | 'page' | 'brand';

const TONE_CLASSES: Record<SkeletonTone, string> = {
  card: 'bg-skeleton',
  page: 'bg-skeleton-strong',
  brand: 'bg-skeleton-brand [--shimmer-highlight:var(--color-skeleton-brand-highlight)]',
};

type SkeletonProps = {
  className?: string;
  tone?: SkeletonTone;
};

/**
 * A grey block shaped like the content that is loading, with the app's sweeping shimmer (the
 * loading standard). Decorative: put a group of them in a SkeletonGroup, which announces them.
 */
export function Skeleton({ className, tone = 'card' }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn('shimmer relative rounded-md', TONE_CLASSES[tone], className)}
    />
  );
}

type SkeletonTextProps = {
  lines: number;
  /** Classes for each line, e.g. its height ("h-4" by default). */
  lineClassName?: string;
  className?: string;
  tone?: SkeletonTone;
};

// Paragraphs rarely end flush: the last line stops short.
const LAST_LINE_WIDTH = 'w-3/5';

/** A paragraph of skeleton lines; the last one is shorter, like real text. */
export function SkeletonText({ lines, lineClassName, className, tone }: SkeletonTextProps) {
  return (
    <div aria-hidden="true" className={cn('flex flex-col gap-2', className)}>
      {Array.from({ length: lines }, (_, index) => (
        <Skeleton
          key={index}
          tone={tone}
          className={cn(
            'h-4 w-full rounded-sm',
            index === lines - 1 && lines > 1 && LAST_LINE_WIDTH,
            lineClassName,
          )}
        />
      ))}
    </div>
  );
}

type SkeletonGroupProps = {
  /** What is loading, for screen readers ("Loading your account"). */
  label: string;
  className?: string;
  children: ReactNode;
};

/**
 * Wraps the skeleton of a screen or section: announces it as loading, and fades it in only after
 * a short moment so quick loads go straight to the content.
 */
export function SkeletonGroup({ label, className, children }: SkeletonGroupProps) {
  return (
    <div
      role="status"
      aria-label={label}
      className={cn('motion-safe:animate-skeleton-in', className)}
    >
      {children}
    </div>
  );
}
