'use client';

import { useToast } from '@/components/ui/ToastProvider';

import { useNoteChanges } from '../hooks/useNoteChanges';
import type { MyNote } from '../types';
import { ConfirmDialog } from './ConfirmDialog';

type DeleteNoteDialogProps = {
  /** The note to delete; undefined while closed. */
  note: MyNote | undefined;
  onClose: () => void;
  onDeleted: () => void;
};

/** Asks first: a deleted note can't be brought back. */
export function DeleteNoteDialog({ note, onClose, onDeleted }: DeleteNoteDialogProps) {
  const toast = useToast();
  const { remove } = useNoteChanges();

  function handleDelete(target: MyNote) {
    remove.mutate(target, {
      onSuccess: () => {
        toast.show({ title: 'Note deleted' });
        onDeleted();
      },
      onError: () =>
        toast.show({
          title: "Your note wasn't deleted",
          description: 'Please check your connection and try again.',
        }),
    });
  }

  return (
    <ConfirmDialog
      isOpen={note !== undefined}
      title="Delete this note?"
      cancelLabel="Keep it"
      confirmLabel="Delete"
      busyLabel="Deleting your note…"
      isBusy={remove.isPending}
      onCancel={onClose}
      onConfirm={() => note && handleDelete(note)}
    >
      <p className="line-clamp-3 wrap-break-word text-foreground">“{note?.body}”</p>
      <p className="mt-2">You can&apos;t get it back.</p>
    </ConfirmDialog>
  );
}
