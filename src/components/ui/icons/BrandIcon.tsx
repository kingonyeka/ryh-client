import type { ReactNode, SVGProps } from 'react';

import { cn } from '@/lib/utils';

export type BrandIconProps = SVGProps<SVGSVGElement>;

/** A filled 24×24 brand mark, drawn in the current text colour. Decorative: label its control. */
export function BrandIcon({
  className,
  children,
  ...props
}: BrandIconProps & { children: ReactNode }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      className={cn('size-6 shrink-0', className)}
      {...props}
    >
      {children}
    </svg>
  );
}
