'use client';

import { useId, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

import { Dialog } from './Dialog';
import { CloseIcon } from './icons';

/** The panel's place and its slide from the edge, for a Dialog with its own layout. */
export const DRAWER_CLASSES = cn(
  'md:my-0 md:mr-0 md:h-full md:max-w-140 md:rounded-none',
  'motion-safe:transition-transform motion-safe:duration-300 motion-safe:open:starting:translate-y-full md:motion-safe:open:starting:translate-x-full md:motion-safe:open:starting:translate-y-0',
);

type DrawerProps = {
  isOpen: boolean;
  /** Esc, a click outside, or the close button. */
  onClose: () => void;
  /** The small line over the title. */
  eyebrow?: string;
  title: string;
  /** Stays at the bottom when the content is shorter than the screen. */
  footer?: ReactNode;
  className?: string;
  children: ReactNode;
};

/**
 * RS·04: a modal panel on the right edge, the full height of the screen. On small screens it's a
 * bottom sheet, like Dialog, which it's built on (focus, Esc and the backdrop work the same).
 */
export function Drawer({
  isOpen,
  onClose,
  eyebrow,
  title,
  footer,
  className,
  children,
}: DrawerProps) {
  const titleId = useId();

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      labelledBy={titleId}
      className={cn(DRAWER_CLASSES, className)}
    >
      <div className="flex min-h-full flex-col p-6 text-left md:p-8">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            {eyebrow && <p className="text-caption font-bold text-muted">{eyebrow}</p>}
            <h2 id={titleId} className="mt-1 text-h3 text-heading md:text-h2">
              {title}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="flex size-11 shrink-0 press items-center justify-center rounded-md border border-border-field text-heading hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            <CloseIcon className="size-4" />
          </button>
        </div>
        <div className="mt-5 flex flex-col gap-5">{children}</div>
        {footer && (
          <div className="mt-auto pt-8">
            <div className="border-t border-border pt-5">{footer}</div>
          </div>
        )}
      </div>
    </Dialog>
  );
}
