import { cn } from '@/lib/utils';

/**
 * A grey placeholder block shaped like the content that is loading; it pulses unless motion is
 * reduced. Decorative: wrap a group of them in an element with role="status" and a label.
 */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn('rounded-md bg-surface motion-safe:animate-pulse', className)}
    />
  );
}
