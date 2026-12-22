import type { CSSProperties, ReactNode } from 'react';

import { cn } from '@/lib/utils';

/**
 * Phone sizing for a button in a CtaPair: it fills its half and a long label wraps onto a second
 * line inside it. Add the button's own height and width from `md:` (e.g. `md:h-14 md:w-46`).
 */
export const CTA_HALF = 'h-auto min-h-14 px-3 py-2 text-center md:min-h-0 md:py-0';

type CtaPairProps = {
  /** Gaps and margins; the gap from 768px up is the caller's (e.g. `md:gap-6`). */
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
};

/**
 * Two calls to action side by side on every phone, as equal halves (newest fixes); from 768px
 * they sit at their own widths in a row that may wrap.
 */
export function CtaPair({ className, style, children }: CtaPairProps) {
  return (
    <div style={style} className={cn('grid grid-cols-2 gap-3 md:flex md:flex-wrap', className)}>
      {children}
    </div>
  );
}
