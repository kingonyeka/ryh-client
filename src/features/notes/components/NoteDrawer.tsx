'use client';

import { useRouter } from 'next/navigation';
import { useId, useState, type MouseEvent } from 'react';

import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { DialogHeading } from '@/components/ui/DialogHeading';
import { DRAWER_CLASSES } from '@/components/ui/Drawer';
import { LockIcon, TrashIcon } from '@/components/ui/icons';
import { TextareaField } from '@/components/ui/TextareaField';
import { useToast } from '@/components/ui/ToastProvider';
import { formatDay, formatTime } from '@/lib/dates';
import { cn } from '@/lib/utils';

import { maxLength } from '../note-limits';
import { noteHistory } from '../note-format';
import { useNoteChanges } from '../hooks/useNoteChanges';
import type { MyNote, NoteGroup, NoteSource } from '../types';
import { DiscardDialog } from './ConfirmDialog';
import { DeleteNoteDialog } from './DeleteNoteDialog';
import { NoteContext } from './NoteContext';
import { SourceTile } from './SourceTile';

const TITLES: Record<NoteSource, string> = {
  courses: 'Lesson note',
  consultations: 'Consultation note',
  classes: 'Class note',
  personal: 'Personal note',
};

function aboutLine(note: MyNote, group: NoteGroup) {
  if (group.source === 'courses') {
    return [note.place, note.moment && `at ${note.moment.label}`].filter(Boolean).join(' · ');
  }
  if (!group.startsAt) return '';
  const day = formatDay(group.startsAt);
  return group.source === 'classes'
    ? `${note.place} · ${day}`
    : `${day} · ${formatTime(group.startsAt)} · ${group.minutes} min video call`;
}

type NoteDrawerProps = {
  open: { note: MyNote; group: NoteGroup } | undefined;
  onClose: () => void;
  onShowGroup: (group: NoteGroup) => void;
};

/** MN·03: one note, to read, change or delete, and what else came from the same place. */
export function NoteDrawer({ open, onClose, onShowGroup }: NoteDrawerProps) {
  const titleId = useId();
  const router = useRouter();
  const toast = useToast();
  const { edit } = useNoteChanges();
  const [draft, setDraft] = useState<string>();
  /** What to do once they agree to lose what they typed. */
  const [leaving, setLeaving] = useState<{ go: () => void }>();
  const [isDeleting, setIsDeleting] = useState(false);
  const note = open?.note;
  const body = draft ?? note?.body ?? '';
  const isDirty = note !== undefined && body !== note.body;

  function close() {
    setDraft(undefined);
    setLeaving(undefined);
    setIsDeleting(false);
    onClose();
  }

  function leave(go: () => void) {
    if (edit.isPending) return;
    if (isDirty) setLeaving({ go });
    else go();
  }

  function handleLink(event: MouseEvent, href: string) {
    if (!isDirty) return;
    event.preventDefault();
    leave(() => router.push(href));
  }

  function handleSave() {
    if (!note) return;
    edit.mutate(
      { note, body: body.trim() },
      {
        onSuccess: () => {
          toast.show({ title: 'Note saved' });
          close();
        },
        onError: () =>
          toast.show({
            title: "Your change wasn't saved",
            description: 'Please check your connection and try again.',
          }),
      },
    );
  }

  return (
    <>
      <Dialog
        isOpen={open !== undefined}
        onClose={close}
        onCloseRequest={() => leave(close)}
        labelledBy={titleId}
        className={cn(DRAWER_CLASSES, 'md:max-w-120')}
      >
        {open && note && (
          <div className="flex min-h-full flex-col text-left">
            <div className="flex-1 px-6 pt-7 pb-8 md:px-7">
              <DialogHeading
                id={titleId}
                title={TITLES[note.source]}
                titleClassName="text-h2"
                onClose={() => leave(close)}
              />
              {note.source !== 'personal' && (
                <div className="mt-4 flex min-h-17 items-center gap-3 rounded-md bg-surface px-4 py-3">
                  <SourceTile source={note.source} />
                  <div className="min-w-0">
                    <p className="text-body font-semibold text-heading">{open.group.title}</p>
                    <p className="text-caption text-muted">{aboutLine(note, open.group)}</p>
                  </div>
                </div>
              )}
              <TextareaField
                label="Your note"
                value={body}
                maxLength={maxLength(note.source)}
                onChange={(event) => setDraft(event.target.value)}
                className="mt-5"
                labelClassName="pb-2 text-body-sm"
                textareaClassName="min-h-40"
              />
              <p className="mt-4 flex items-start gap-2 text-eyebrow font-normal text-muted">
                <LockIcon className="size-4 shrink-0" />
                {noteHistory(note)}
              </p>
              <NoteContext
                note={note}
                group={open.group}
                onLeave={handleLink}
                onShowGroup={(group) =>
                  leave(() => {
                    close();
                    onShowGroup(group);
                  })
                }
              />
            </div>
            <div className="flex flex-wrap items-center gap-3 border-t border-border px-6 py-6 md:px-7 md:py-10">
              <Button
                variant="tertiary"
                size="md"
                leadingIcon={<TrashIcon className="size-5" />}
                onClick={() => setIsDeleting(true)}
                disabled={edit.isPending}
                className="-ml-4 gap-2 text-error-600"
              >
                Delete
              </Button>
              <Button
                variant="secondary"
                size="md"
                onClick={() => leave(close)}
                disabled={edit.isPending}
                className="ml-auto"
              >
                Cancel
              </Button>
              <Button
                size="md"
                onClick={handleSave}
                disabled={!isDirty || !body.trim()}
                isLoading={edit.isPending}
                loadingLabel="Saving your note…"
                className="max-[22rem]:w-full"
              >
                Save changes
              </Button>
            </div>
          </div>
        )}
      </Dialog>
      <DiscardDialog
        isOpen={leaving !== undefined}
        onKeep={() => setLeaving(undefined)}
        onDiscard={() => {
          setLeaving(undefined);
          setDraft(undefined);
          leaving?.go();
        }}
      />
      <DeleteNoteDialog
        note={isDeleting ? note : undefined}
        onClose={() => setIsDeleting(false)}
        onDeleted={close}
      />
    </>
  );
}
