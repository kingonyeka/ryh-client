'use client';

import { useEffect, useRef, type MouseEvent, type ReactNode, type SyntheticEvent } from 'react';

import { cn } from '@/lib/utils';

type DialogProps = {
  isOpen: boolean;
  /** Esc, a click on the backdrop, or the caller's own close button. */
  onClose: () => void;
  /**
   * Takes over Esc and the backdrop click, e.g. to ask about unsaved text first: the dialog stays
   * open until `isOpen` is false.
   */
  onCloseRequest?: () => void;
  /** Id of the dialog's heading. */
  labelledBy: string;
  className?: string;
  children: ReactNode;
};

/**
 * Modal built on the native <dialog>: the browser keeps focus inside it, closes it on Esc and
 * returns focus when it closes. Centred from `md`; a bottom sheet on small screens. The content
 * mounts only while open, so each opening starts fresh.
 */
export function Dialog({
  isOpen,
  onClose,
  onCloseRequest,
  labelledBy,
  className,
  children,
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    // istanbul ignore next -- the ref is always set once mounted.
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  // The content fills the dialog, so a click that lands on the dialog itself is on the backdrop.
  function handleClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) (onCloseRequest ?? onClose)();
  }

  // Esc. A file input's own "cancel" bubbles up here too, so only the dialog's counts.
  function handleCancel(event: SyntheticEvent<HTMLDialogElement>) {
    if (!onCloseRequest || event.target !== event.currentTarget) return;
    event.preventDefault();
    onCloseRequest();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={labelledBy}
      onClose={onClose}
      onCancel={handleCancel}
      onClick={handleClick}
      className={cn(
        // Opened from a button row that doesn't wrap, it would otherwise inherit that.
        'whitespace-normal',
        'mx-auto mt-auto mb-0 max-h-full w-full max-w-full overflow-y-auto rounded-t-3xl bg-background shadow-overlay',
        'backdrop:bg-brand-deep/50 md:my-auto md:max-w-130 md:rounded-lg',
        className,
      )}
    >
      {isOpen && children}
    </dialog>
  );
}
