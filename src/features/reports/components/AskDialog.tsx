'use client';

import { useId } from 'react';

import { Dialog } from '@/components/ui/Dialog';
import { CloseIcon } from '@/components/ui/icons';
import { AskQuestion } from '@/features/messages';

type AskDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  about: string;
  suggestions?: readonly string[];
};

/** The document view's question box, on the pages that have no side panel. */
export function AskDialog({ isOpen, onClose, about, suggestions }: AskDialogProps) {
  const titleId = useId();

  return (
    <Dialog isOpen={isOpen} onClose={onClose} labelledBy={titleId}>
      <div className="relative p-6">
        <div className="[&_h2]:pr-12">
          <AskQuestion titleId={titleId} about={about} suggestions={suggestions} onSent={onClose} />
        </div>
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="absolute top-5 right-5 flex size-11 press items-center justify-center rounded-md text-heading hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <CloseIcon className="size-4" />
        </button>
      </div>
    </Dialog>
  );
}
