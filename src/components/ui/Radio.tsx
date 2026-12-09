import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@/lib/utils';

/** The 24px radio circle, shared with RadioCard. Pair with RADIO_DOT_CLASSES after it. */
export const RADIO_INPUT_CLASSES =
  'peer size-6 shrink-0 appearance-none rounded-full border border-slate-500 bg-background checked:border-navy-900 checked:bg-navy-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

/** The white dot shown in a checked circle; position it over the circle's centre. */
export const RADIO_DOT_CLASSES =
  'pointer-events-none absolute hidden size-2 rounded-full bg-background peer-checked:block';

export type RadioProps = Omit<ComponentProps<'input'>, 'type' | 'children'> & {
  label: ReactNode;
};

/**
 * A native radio with its label beside it. The label carries a 44px-tall hit area without
 * making the row taller than drawn.
 */
export function Radio({ label, className, ...props }: RadioProps) {
  return (
    <label
      className={cn(
        'relative inline-flex items-center gap-3 text-body text-foreground after:absolute after:inset-x-0 after:-inset-y-2.5 after:content-[""]',
        className,
      )}
    >
      <span className="relative flex size-6 shrink-0">
        <input type="radio" className={RADIO_INPUT_CLASSES} {...props} />
        <span aria-hidden="true" className={cn(RADIO_DOT_CLASSES, 'top-2 left-2')} />
      </span>
      {label}
    </label>
  );
}
