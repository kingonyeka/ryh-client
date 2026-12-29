'use client';

import { useState } from 'react';

import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/ToastProvider';
import { NoteBox, NoteRow, type PlayerControl } from '@/features/learning';
import { useNow } from '@/hooks/useNow';
import { formatClock } from '@/lib/dates';
import { cn } from '@/lib/utils';

import { useNoteChanges } from '../hooks/useNoteChanges';
import { useNoteDraft } from '../hooks/useNoteDraft';
import { useSessionNotes } from '../hooks/useSessionNotes';
import { noteDay } from '../note-format';
import { maxLength } from '../note-limits';
import type { MyNote, SessionTarget } from '../types';
import { DeleteNoteDialog } from './DeleteNoteDialog';
import { RetryAlert } from './RetryAlert';

/** In the recording's own order; notes without a time come last. */
const secondsOf = ({ moment }: MyNote) => moment?.seconds ?? Number.MAX_SAFE_INTEGER;
const byMoment = (a: MyNote, b: MyNote) => secondsOf(a) - secondsOf(b);

type SessionNotesProps = {
  target: SessionTarget;
  /** A recording: notes save the moment, and their time plays it from there. */
  video?: Pick<PlayerControl, 'time' | 'seek'>;
  /** False while its panel is closed: nothing loads until it's opened, and the text is kept. */
  isShown?: boolean;
};

/** Writing notes in a call, class or recording, with the ones already there under it. */
export function SessionNotes({ target, video, isShown = true }: SessionNotesProps) {
  const toast = useToast();
  const now = useNow();
  const box = useNoteDraft(target, video?.time);
  const list = useSessionNotes(target, isShown);
  const { edit } = useNoteChanges();
  const [deleting, setDeleting] = useState<MyNote>();
  const notes = video ? [...list.notes].sort(byMoment) : list.notes;
  const limit = maxLength(target.kind === 'class' ? 'classes' : 'consultations');

  function handleEdit(note: MyNote, body: string, done: () => void) {
    edit.mutate(
      { note, body },
      {
        onSuccess: done,
        onError: () =>
          toast.show({
            title: "Your change wasn't saved",
            description: 'Please check your connection and try again.',
          }),
      },
    );
  }

  function timeOf({ moment }: MyNote) {
    if (!moment || !video) return undefined;
    return { label: moment.label, onSeek: () => video.seek(moment.seconds) };
  }

  return (
    <div>
      <NoteBox
        draft={box.draft}
        time={box.time}
        maxLength={limit}
        isSaving={box.isSaving}
        onChange={box.change}
        onCancel={box.clear}
        onSave={() => void box.save()}
      />
      {list.isLoading ? (
        <SkeletonGroup label="Loading your notes" className="mt-4 flex flex-col gap-3">
          <Skeleton className="h-20 rounded-lg" />
          <Skeleton className="h-20 rounded-lg" />
        </SkeletonGroup>
      ) : list.hasFailed ? (
        <RetryAlert
          title="We couldn't load your notes"
          isRetrying={list.isRetrying}
          onRetry={list.retry}
        />
      ) : notes.length === 0 ? (
        <p className="mt-4 text-body-sm text-muted">
          No notes yet. What you write here is also in My notes.
        </p>
      ) : (
        <ul
          aria-label="Your notes"
          className={cn(
            'mt-4 flex flex-col gap-3',
            // The slides and transcript are under it.
            video && '-mr-2 max-h-120 overflow-y-auto pr-2',
          )}
        >
          {notes.map((note) => (
            <NoteRow
              key={note.id}
              body={note.body}
              caption={now && `${noteDay(note.createdAt, now)}, ${formatClock(note.createdAt)}`}
              time={timeOf(note)}
              maxLength={limit}
              isSaving={edit.isPending}
              onEdit={(body, done) => handleEdit(note, body, done)}
              onDelete={() => setDeleting(note)}
            />
          ))}
        </ul>
      )}
      <DeleteNoteDialog
        note={deleting}
        onClose={() => setDeleting(undefined)}
        onDeleted={() => setDeleting(undefined)}
      />
    </div>
  );
}
