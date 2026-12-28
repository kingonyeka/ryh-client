'use client';

import { useId, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { DialogHeading } from '@/components/ui/DialogHeading';
import { InfoIcon, LockIcon } from '@/components/ui/icons';
import { TextareaField } from '@/components/ui/TextareaField';
import { useToast } from '@/components/ui/ToastProvider';

import { useNoteChanges } from '../hooks/useNoteChanges';
import { useNoteTargets } from '../hooks/useNoteTargets';
import { maxLength } from '../note-limits';
import type { NoteKind, NoteTarget } from '../types';
import { DiscardDialog } from './ConfirmDialog';
import { KindChips, TargetSelect } from './NoteTargetFields';

type NoteFormProps = {
  titleId: string;
  now: Date;
  initialKind: NoteKind | undefined;
  text: string;
  onText: (text: string) => void;
  isSaving: boolean;
  onSave: (target: NoteTarget) => void;
  onCancel: () => void;
};

function NoteForm({
  titleId,
  now,
  initialKind,
  text,
  onText,
  isSaving,
  onSave,
  onCancel,
}: NoteFormProps) {
  const { kind, setKind, hasClasses, fields, target } = useNoteTargets(now, initialKind);
  const limit = maxLength(kind === 'lesson' ? 'courses' : 'personal');
  const isTooLong = text.trim().length > limit;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (target) onSave(target);
      }}
      className="px-6 pt-7 pb-6 text-left md:px-7 md:pb-13"
    >
      <DialogHeading id={titleId} title="New note" titleClassName="text-h2" onClose={onCancel} />
      <div className="mt-5 flex flex-col gap-5">
        <KindChips kind={kind} hasClasses={hasClasses} onChange={setKind} />
        {fields.map((field) => (
          <TargetSelect key={field.label} field={field} />
        ))}
        <TextareaField
          label="Your note"
          value={text}
          onChange={(event) => onText(event.target.value)}
          error={
            isTooLong
              ? `Notes on a lesson can be up to ${limit.toLocaleString('en-US')} characters.`
              : undefined
          }
          maxLength={maxLength('personal')}
          labelClassName="pb-2 text-body-sm"
          textareaClassName="min-h-35"
        />
        <p className="flex items-center gap-2 rounded-md bg-surface px-3 py-2.5 text-caption text-muted">
          <InfoIcon className="size-5 shrink-0 text-heading" />
          Writing about a lesson? Add the note from the video player so it saves the exact time.
        </p>
      </div>
      <div className="mt-8 flex flex-col gap-3 md:mt-11 md:flex-row md:items-center">
        <p className="flex items-center gap-2 text-eyebrow font-normal text-muted md:mr-auto">
          <LockIcon className="size-4 shrink-0" />
          Only you can see your notes
        </p>
        <Button variant="secondary" size="md" onClick={onCancel} disabled={isSaving}>
          Cancel
        </Button>
        <Button
          type="submit"
          size="md"
          disabled={!target || !text.trim() || isTooLong}
          isLoading={isSaving}
          loadingLabel="Saving your note…"
        >
          Save note
        </Button>
      </div>
    </form>
  );
}

type NoteDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  now: Date;
  /** What it's about to start with; otherwise a consultation, if they've had one. */
  initialKind?: NoteKind;
};

/** MN·04 "New note": what it's about, and the text. Also opened from Home. */
export function NoteDialog({ isOpen, onClose, now, initialKind }: NoteDialogProps) {
  const titleId = useId();
  const toast = useToast();
  const { add } = useNoteChanges();
  const [text, setText] = useState('');
  const [isAsking, setIsAsking] = useState(false);

  function close() {
    setText('');
    setIsAsking(false);
    onClose();
  }

  function requestClose() {
    if (add.isPending) return;
    if (text.trim()) setIsAsking(true);
    else close();
  }

  function handleSave(target: NoteTarget) {
    add.mutate(
      { target, body: text.trim() },
      {
        onSuccess: () => {
          toast.show({ title: 'Note saved', description: 'You can find it in My notes.' });
          close();
        },
        // The text stays, so nothing has to be typed again.
        onError: () =>
          toast.show({
            title: "Your note wasn't saved",
            description: 'Please check your connection and try again.',
          }),
      },
    );
  }

  return (
    <>
      <Dialog
        isOpen={isOpen}
        onClose={close}
        onCloseRequest={requestClose}
        labelledBy={titleId}
        className="md:max-w-150"
      >
        <NoteForm
          titleId={titleId}
          now={now}
          initialKind={initialKind}
          text={text}
          onText={setText}
          isSaving={add.isPending}
          onSave={handleSave}
          onCancel={requestClose}
        />
      </Dialog>
      <DiscardDialog isOpen={isAsking} onKeep={() => setIsAsking(false)} onDiscard={close} />
    </>
  );
}
