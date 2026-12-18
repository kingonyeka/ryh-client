'use client';

import Link from 'next/link';
import { useId, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { PlayIcon } from '@/components/ui/icons';

import type { Note } from '../../schemas';

const TIME_CLASSES =
  'flex shrink-0 items-center gap-1 rounded-md bg-orange-100 px-2 py-1 text-caption font-bold text-accent press focus-visible:outline-2 focus-visible:outline-focus';

type NoteTime = { label: string } & ({ onSeek: () => void } | { href: string });

type NoteRowProps = {
  note: Note;
  /** The moment: jumps the video there, or opens the lesson it's from. */
  time: NoteTime | undefined;
  isSaving: boolean;
  onEdit: (body: string, done: () => void) => void;
  onDelete: () => void;
};

/** One of "Your notes": its moment, the text, the lesson, and Edit. */
export function NoteRow({ note, time, isSaving, onEdit, onDelete }: NoteRowProps) {
  const id = useId();
  const [draft, setDraft] = useState<string>();
  const isEditing = draft !== undefined;
  const timeContent = (
    <>
      <PlayIcon className="size-3" fill="currentColor" />
      {time?.label}
    </>
  );

  return (
    <li className="flex items-start gap-4 rounded-lg border border-border bg-background p-4">
      {time &&
        ('onSeek' in time ? (
          <button
            type="button"
            onClick={time.onSeek}
            aria-label={`Play from ${time.label}`}
            className={TIME_CLASSES}
          >
            {timeContent}
          </button>
        ) : (
          <Link
            href={time.href}
            aria-label={`Open the lesson at ${time.label}`}
            className={TIME_CLASSES}
          >
            {timeContent}
          </Link>
        ))}
      <div className="min-w-0 flex-1">
        {isEditing ? (
          <>
            <label htmlFor={`${id}-edit`} className="sr-only">
              Edit note
            </label>
            <textarea
              id={`${id}-edit`}
              value={draft}
              maxLength={2000}
              rows={3}
              onChange={(event) => setDraft(event.target.value)}
              className="w-full rounded-md border border-border-field p-2 text-body text-foreground focus:border-border-focus focus-visible:outline-2 focus-visible:outline-focus"
            />
            <div className="mt-2 flex flex-wrap gap-2">
              <Button
                size="sm"
                disabled={!draft.trim()}
                isLoading={isSaving}
                loadingLabel="Saving…"
                onClick={() => onEdit(draft.trim(), () => setDraft(undefined))}
              >
                Save
              </Button>
              <Button variant="secondary" size="sm" onClick={() => setDraft(undefined)}>
                Cancel
              </Button>
              <Button
                variant="tertiary"
                size="sm"
                disabled={isSaving}
                onClick={onDelete}
                className="text-error-600"
              >
                Delete
              </Button>
            </div>
          </>
        ) : (
          <>
            <p className="text-body text-foreground">{note.body}</p>
            {note.lessonTitle && <p className="mt-1 text-caption text-muted">{note.lessonTitle}</p>}
          </>
        )}
      </div>
      {!isEditing && (
        <button
          type="button"
          onClick={() => setDraft(note.body)}
          aria-label={`Edit note: ${note.body}`}
          className="shrink-0 rounded-md px-2 py-1 text-body font-bold text-heading hover:underline focus-visible:outline-2 focus-visible:outline-focus"
        >
          Edit
        </button>
      )}
    </li>
  );
}
