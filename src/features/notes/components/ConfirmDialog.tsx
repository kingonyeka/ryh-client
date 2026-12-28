'use client';

import { useId, type ReactNode } from 'react';

import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';

type ConfirmDialogProps = {
  isOpen: boolean;
  title: string;
  children: ReactNode;
  cancelLabel: string;
  confirmLabel: string;
  /** Announced while it's working. */
  busyLabel?: string;
  isBusy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

/** "Are you sure?" for a note: the safe answer comes first, and Esc means the same. */
export function ConfirmDialog({
  isOpen,
  title,
  children,
  cancelLabel,
  confirmLabel,
  busyLabel,
  isBusy = false,
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  const titleId = useId();

  return (
    <Dialog isOpen={isOpen} onClose={onCancel} labelledBy={titleId} className="md:max-w-110">
      <div className="p-6 md:p-7">
        <h2 id={titleId} className="text-h3 text-heading">
          {title}
        </h2>
        <div className="mt-2 text-body text-muted">{children}</div>
        <div className="mt-6 flex flex-col gap-3 md:flex-row md:justify-end">
          <Button variant="secondary" size="md" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button
            size="md"
            isLoading={isBusy}
            loadingLabel={busyLabel}
            onClick={onConfirm}
            className="bg-error-600 enabled:hover:bg-error-700 enabled:active:bg-error-800"
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

type DiscardDialogProps = { isOpen: boolean; onKeep: () => void; onDiscard: () => void };

/** Closing with text that isn't saved. */
export function DiscardDialog({ isOpen, onKeep, onDiscard }: DiscardDialogProps) {
  return (
    <ConfirmDialog
      isOpen={isOpen}
      title="Discard what you wrote?"
      cancelLabel="Keep writing"
      confirmLabel="Discard"
      onCancel={onKeep}
      onConfirm={onDiscard}
    >
      It hasn&apos;t been saved yet.
    </ConfirmDialog>
  );
}
