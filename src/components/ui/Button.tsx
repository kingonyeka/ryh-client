import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@/lib/utils';

const BASE_CLASSES =
  'inline-flex items-center justify-center gap-3 rounded-md text-body font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500';

const VARIANT_CLASSES = {
  primary: 'bg-primary-500 text-white',
  outline: 'border border-slate-200 bg-background text-ink-700',
} as const;

// Buttons only react to hover while enabled; links have no disabled state.
const HOVER_CLASSES = {
  button: { primary: 'enabled:hover:bg-primary-600', outline: '' },
  link: { primary: 'hover:bg-primary-600', outline: '' },
} as const;

const SIZE_CLASSES = {
  md: 'h-12 px-4',
  lg: 'h-14 px-6',
} as const;

export type ButtonVariant = keyof typeof VARIANT_CLASSES;
export type ButtonSize = keyof typeof SIZE_CLASSES;

export type ButtonStyleOptions = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isFullWidth?: boolean;
  /** 'link' for an <a> styled as a button (see ButtonLink). */
  element?: keyof typeof HOVER_CLASSES;
};

/** The button look, shared by Button and ButtonLink. */
export function buttonClasses({
  variant = 'primary',
  size = 'lg',
  isFullWidth = false,
  element = 'button',
}: ButtonStyleOptions = {}) {
  return cn(
    BASE_CLASSES,
    element === 'button' && 'disabled:cursor-not-allowed disabled:opacity-60',
    VARIANT_CLASSES[variant],
    HOVER_CLASSES[element][variant],
    SIZE_CLASSES[size],
    isFullWidth && 'w-full',
  );
}

export type ButtonProps = ComponentProps<'button'> &
  Omit<ButtonStyleOptions, 'element'> & {
    /** Disables the button and announces it as busy while an action runs. */
    isLoading?: boolean;
    /** Shown instead of the children while loading, e.g. "Sending…". */
    loadingLabel?: string;
    leadingIcon?: ReactNode;
  };

export function Button({
  variant,
  size,
  isFullWidth,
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
      className={cn(buttonClasses({ variant, size, isFullWidth }), className)}
      {...props}
    >
      {leadingIcon}
      {isLoading && loadingLabel ? loadingLabel : children}
    </button>
  );
}
