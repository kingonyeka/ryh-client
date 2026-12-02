import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

import { buttonClasses, type ButtonVariant } from './Button';

// Hover and press keep the resting colour: nothing happens when it's used.
const STILL_CLASSES = {
  primary: 'enabled:hover:bg-primary enabled:active:bg-primary',
  secondary: 'enabled:hover:bg-background enabled:active:bg-background',
  tertiary: 'enabled:hover:bg-transparent enabled:active:bg-transparent',
} as const;

type ComingSoonButtonProps = {
  variant?: ButtonVariant;
  leadingIcon?: ReactNode;
  className?: string;
  children: ReactNode;
};

/**
 * A call to action whose page isn't built yet: drawn as designed, focusable and announced as
 * unavailable ("coming soon"), but it does nothing.
 */
export function ComingSoonButton({
  variant = 'primary',
  leadingIcon,
  className,
  children,
}: ComingSoonButtonProps) {
  return (
    <button
      type="button"
      aria-disabled="true"
      className={cn(
        buttonClasses({ variant, size: 'md' }),
        STILL_CLASSES[variant],
        'cursor-not-allowed',
        className,
      )}
    >
      {leadingIcon}
      {children}
      <span className="sr-only"> (coming soon)</span>
    </button>
  );
}
