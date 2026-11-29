import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@/lib/utils';

const VARIANT_CLASSES = {
  primary: 'bg-primary-500 text-white enabled:hover:bg-primary-600',
  outline: 'border border-slate-200 bg-background text-ink-700',
} as const;

const SIZE_CLASSES = {
  md: 'h-12 px-4',
  lg: 'h-14 px-6',
} as const;

export type ButtonVariant = keyof typeof VARIANT_CLASSES;
export type ButtonSize = keyof typeof SIZE_CLASSES;

export type ButtonProps = ComponentProps<'button'> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isFullWidth?: boolean;
  /** Disables the button and announces it as busy while an action runs. */
  isLoading?: boolean;
  /** Shown instead of the children while loading, e.g. "Sending…". */
  loadingLabel?: string;
  leadingIcon?: ReactNode;
};

export function Button({
  variant = 'primary',
  size = 'lg',
  isFullWidth = false,
  isLoading = false,
  loadingLabel,
  leadingIcon,
  type = 'button',
  disabled,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={cn(
        'inline-flex items-center justify-center gap-3 rounded-md text-body font-bold transition-colors',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500',
        'disabled:cursor-not-allowed disabled:opacity-60',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        isFullWidth && 'w-full',
        className,
      )}
      {...props}
    >
      {leadingIcon}
      {isLoading && loadingLabel ? loadingLabel : children}
    </button>
  );
}
