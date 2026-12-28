'use client';

import { useId, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { ClockIcon } from '@/components/ui/icons';
import { useToast } from '@/components/ui/ToastProvider';
import { cn } from '@/lib/utils';
import { hrefAt } from '@/lib/video-start';

import { clock, lessonHref } from '../../course-format';
import { useLessonDownloads, useNoteChanges, useNotes } from '../../hooks/useLessonWork';
import type { PlayerControl } from '../../hooks/useVimeoPlayer';
import type { Note } from '../../schemas';
import { NoteRow } from './NoteRow';

const MAX_LENGTH = 2000;
const TRY_AGAIN = 'Please check your connection and try again.';

type NotesTabProps = {
  slug: string;
  lessonId: string;
  /** Video lessons stamp each note with the moment it was written at. */
  control: PlayerControl | undefined;
};

/** L·A5: private notes, stamped with the moment in the video. */
export function NotesTab({ slug, lessonId, control }: NotesTabProps) {
  const id = useId();
  const toast = useToast();
  const notes = useNotes(slug);
  const { add, edit, remove } = useNoteChanges(slug, lessonId);
  const downloads = useLessonDownloads(slug, lessonId);
  const [draft, setDraft] = useState('');
  const [at, setAt] = useState<number>();
  const [isAll, setIsAll] = useState(false);
  const all = notes.data ?? [];
  const shown = isAll ? all : all.filter((note) => note.lessonId === lessonId);

  function handleSave() {
    add.mutate(
      { body: draft.trim(), ...(at !== undefined && { atSeconds: at }) },
      {
        onSuccess: () => {
          setDraft('');
          setAt(undefined);
        },
        onError: () => toast.show({ title: "Your note wasn't saved", description: TRY_AGAIN }),
      },
    );
  }

  function timeOf(note: Note) {
    if (note.atSeconds === null || note.atSeconds === undefined) return undefined;
    const label = note.at ?? clock(note.atSeconds);
    const atSeconds = note.atSeconds;
    return note.lessonId === lessonId && control
      ? { label, onSeek: () => control.seek(atSeconds) }
      : { label, href: hrefAt(lessonHref(slug, note.lessonId), atSeconds) };
  }

  return (
    <div>
      <div className="rounded-lg border border-primary bg-background p-4">
        <div className="flex items-start gap-3">
          {control && (
            <span className="flex shrink-0 items-center gap-1 rounded-md bg-orange-100 px-2 py-1 text-caption font-bold text-accent">
              <ClockIcon className="size-4" />
              <span className="sr-only">At </span>
              {clock(at ?? control.time)}
            </span>
          )}
          <label htmlFor={`${id}-note`} className="sr-only">
            Add a note
          </label>
          <textarea
            id={`${id}-note`}
            value={draft}
            maxLength={MAX_LENGTH}
            rows={2}
            // The moment it's about: when they start writing, not when they save.
            onFocus={() => {
              if (control && at === undefined) setAt(control.time);
            }}
            onChange={(event) => setDraft(event.target.value)}
            placeholder={control ? 'Add a note at this moment…' : 'Add a note…'}
            className="min-h-12 w-full resize-y bg-transparent text-body text-foreground placeholder:text-muted focus-visible:outline-none"
          />
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="text-caption text-muted">Only you can see your notes</p>
          <div className="flex gap-2">
            <Button
              variant="tertiary"
              size="sm"
              onClick={() => {
                setDraft('');
                setAt(undefined);
              }}
              disabled={!draft}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleSave}
              disabled={!draft.trim()}
              isLoading={add.isPending}
              loadingLabel="Saving your note…"
            >
              Save note
            </Button>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-title text-heading">Your notes</h3>
        <div className="flex flex-wrap items-center gap-2">
          {[
            { label: 'This lesson', isOn: !isAll },
            { label: `All lessons · ${all.length}`, isOn: isAll },
          ].map(({ label, isOn }) => (
            <button
              key={label}
              type="button"
              aria-pressed={isOn}
              onClick={() => setIsAll(label !== 'This lesson')}
              className={cn(
                'h-8 press rounded-full px-3 text-caption font-semibold focus-visible:outline-2 focus-visible:outline-focus',
                isOn ? 'bg-brand-deep text-on-brand' : 'bg-background text-heading',
              )}
            >
              {label}
            </button>
          ))}
          {all.length > 0 && (
            <Button
              variant="tertiary"
              size="sm"
              isLoading={downloads.notes.isPending}
              loadingLabel="Downloading your notes…"
              onClick={() =>
                downloads.notes.mutate(undefined, {
                  onError: () =>
                    toast.show({ title: "Your notes didn't download", description: TRY_AGAIN }),
                })
              }
            >
              Download notes
            </Button>
          )}
        </div>
      </div>

      {notes.isPending ? (
        <p className="mt-4 text-body-sm text-muted">Loading your notes…</p>
      ) : notes.isError ? (
        <p className="mt-4 text-body-sm text-muted">
          We couldn&apos;t load your notes.{' '}
          <button
            type="button"
            onClick={() => void notes.refetch()}
            className="font-bold underline"
          >
            Try again
          </button>
        </p>
      ) : shown.length === 0 ? (
        <p className="mt-4 text-body-sm text-muted">
          {isAll ? 'No notes in this course yet.' : 'No notes for this lesson yet.'}
        </p>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {shown.map((note) => (
            <NoteRow
              key={note.id}
              note={note}
              time={timeOf(note)}
              isSaving={edit.isPending || remove.isPending}
              onEdit={(body, done) =>
                edit.mutate(
                  { id: note.id, body },
                  {
                    onSuccess: done,
                    onError: () =>
                      toast.show({ title: "Your change wasn't saved", description: TRY_AGAIN }),
                  },
                )
              }
              onDelete={() =>
                remove.mutate(note.id, {
                  onError: () =>
                    toast.show({ title: "Your note wasn't deleted", description: TRY_AGAIN }),
                })
              }
            />
          ))}
        </ul>
      )}
    </div>
  );
}
