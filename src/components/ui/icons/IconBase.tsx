import type { SVGProps } from 'react';

import { cn } from '@/lib/utils';

export type IconProps = SVGProps<SVGSVGElement>;

/** Decorative 24×24 line icon. Pair it with visible text; it is hidden from screen readers. */
export function IconBase({ className, children, ...props }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={cn('size-5 shrink-0', className)}
      {...props}
    >
      {children}
    </svg>
  );
}
