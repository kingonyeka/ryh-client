'use client';

import { useId } from 'react';

import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';

type LeaveClassDialogProps = {
  isOpen: boolean;
  isLeaving: boolean;
  onStay: () => void;
  onLeave: () => void;
};

/** Not designed: Exit (or the logo) during the class asks first, so nobody drops out by mistake. */
export function LeaveClassDialog({ isOpen, isLeaving, onStay, onLeave }: LeaveClassDialogProps) {
  const titleId = useId();
  return (
    <Dialog isOpen={isOpen} onClose={onStay} labelledBy={titleId}>
      <div className="flex flex-col gap-4 p-6 text-left md:p-8">
        <h2 id={titleId} className="text-h3 text-heading">
          Leave the class?
        </h2>
        <p className="text-body text-foreground">
          You can come back in while it&apos;s on. If you miss the rest, the replay is ready about 2
          hours after it ends.
        </p>
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" size="md" onClick={onStay} disabled={isLeaving}>
            Stay in class
          </Button>
          <Button
            variant="primary"
            className="bg-error-700 enabled:hover:bg-error-800 enabled:active:bg-error-800"
            size="md"
            onClick={onLeave}
            isLoading={isLeaving}
            loadingLabel="Leaving…"
          >
            Leave class
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
