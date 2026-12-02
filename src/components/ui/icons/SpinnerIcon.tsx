import { cn } from '@/lib/utils';

import { IconBase, type IconProps } from './IconBase';

/** Loading indicator. Spins only when the user hasn't asked for reduced motion. */
export function SpinnerIcon({ className, ...props }: IconProps) {
  return (
    <IconBase strokeWidth={2} className={cn('motion-safe:animate-spin', className)} {...props}>
      <path d="M21 12a9 9 0 1 1-9-9" />
    </IconBase>
  );
}
