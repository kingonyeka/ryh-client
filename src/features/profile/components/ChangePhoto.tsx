'use client';

import { useState } from 'react';

import { Button } from '@/components/ui/Button';
import { CameraIcon } from '@/components/ui/icons';
import { useToast } from '@/components/ui/ToastProvider';
import type { Account } from '@/lib/auth';

import type { PhotoToast } from '../constants';
import { useUndoPhoto } from '../hooks/useProfilePhoto';
import { PhotoDialog } from './PhotoDialog';

/** "Change photo" on the summary card, and the PF·01 dialog it opens. */
export function ChangePhoto({ account }: { account: Account }) {
  const [isOpen, setIsOpen] = useState(false);
  const toast = useToast();
  // Lives here, not in the dialog: Undo is offered after the dialog has closed (PF·01b).
  const undo = useUndoPhoto();

  function handleDone(message: PhotoToast) {
    setIsOpen(false);
    toast.show({ ...message, action: { label: 'Undo', onClick: () => undo.mutate() } });
  }

  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        leadingIcon={<CameraIcon className="size-4" />}
        onClick={() => setIsOpen(true)}
        className="gap-2 md:ml-auto"
      >
        Change photo
      </Button>
      <PhotoDialog
        account={account}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        onDone={handleDone}
      />
    </>
  );
}
