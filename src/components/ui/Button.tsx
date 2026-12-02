import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@/lib/utils';

import { SpinnerIcon } from './icons';

const BASE_CLASSES =
  'relative inline-flex items-center justify-center gap-3 rounded-md text-body font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

// Design system "Actions": one primary action per task; secondary for parallel options such as
// Back or Cancel; tertiary for contextual actions without a filled surface.
const VARIANT_CLASSES = {
  primary: 'bg-primary text-on-primary',
  secondary: 'border border-border-field bg-background text-action-text',
  tertiary: 'bg-transparent text-action-text',
} as const;

// Buttons only react to hover and press while enabled; links have no disabled state.
const INTERACTION_CLASSES = {
  button: {
    primary: 'enabled:hover:bg-primary-hover enabled:active:bg-primary-pressed',
    secondary: 'enabled:hover:bg-action-hover enabled:active:bg-action-pressed',
    tertiary: 'enabled:hover:bg-action-hover enabled:active:bg-action-pressed',
  },
  link: {
    primary: 'hover:bg-primary-hover active:bg-primary-pressed',
    secondary: 'hover:bg-action-hover active:bg-action-pressed',
    tertiary: 'hover:bg-action-hover active:bg-action-pressed',
  },
} as const;

const SIZE_CLASSES = {
  sm: 'h-10 px-4',
  md: 'h-12 px-4',
  lg: 'h-14 px-6',
} as const;

const DISABLED_CLASSES = 'cursor-not-allowed border-transparent bg-disabled text-on-disabled';

export type ButtonVariant = keyof typeof VARIANT_CLASSES;
export type ButtonSize = keyof typeof SIZE_CLASSES;

export type ButtonStyleOptions = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isFullWidth?: boolean;
  /** 'link' for an <a> styled as a button (see ButtonLink). */
  element?: keyof typeof INTERACTION_CLASSES;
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
    VARIANT_CLASSES[variant],
    INTERACTION_CLASSES[element][variant],
    SIZE_CLASSES[size],
    isFullWidth && 'w-full',
  );
}

export type ButtonProps = ComponentProps<'button'> &
  Omit<ButtonStyleOptions, 'element'> & {
    /** Disables the button, shows a spinner and announces it as busy while an action runs. */
    isLoading?: boolean;
    /** Announced to screen readers while loading, e.g. "Sending…". The visible label stays. */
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
  // A loading button keeps its colours (only the spinner changes) so it doesn't flash grey.
  const isInactive = disabled && !isLoading;

  return (
    <>
      <button
        type={type}
        disabled={disabled || isLoading}
        aria-busy={isLoading || undefined}
        className={cn(
          buttonClasses({ variant, size, isFullWidth }),
          isLoading && 'cursor-progress',
          isInactive && DISABLED_CLASSES,
          className,
        )}
        {...props}
      >
        {leadingIcon}
        {children}
        {isLoading && (
          // Full-width buttons have room to keep the spinner out of the flow, so the width
          // doesn't change. Hugging buttons place it after the label instead of over it.
          <SpinnerIcon
            data-testid="button-spinner"
            className={cn('size-4', isFullWidth && 'absolute right-4')}
          />
        )}
      </button>
      {loadingLabel && (
        // Always rendered so screen readers pick up the text when it appears.
        <span role="status" className="sr-only">
          {isLoading ? loadingLabel : ''}
        </span>
      )}
    </>
  );
}
