'use client';

import Link from 'next/link';
import { useId, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { PlayIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

const TIME_CLASSES =
  'flex shrink-0 items-center gap-1 rounded-md bg-orange-100 px-2 py-1 text-caption font-bold text-accent press focus-visible:outline-2 focus-visible:outline-focus';

type NoteTime = { label: string } & ({ onSeek: () => void } | { href: string });

type NoteRowProps = {
  body: string;
  /** The small line under it: the lesson, or when it was written. */
  caption: string | undefined;
  /** The moment: jumps the video there, or opens the lesson it's from. */
  time: NoteTime | undefined;
  maxLength: number;
  isSaving: boolean;
  onEdit: (body: string, done: () => void) => void;
  onDelete: () => void;
};

/** One of "Your notes": its moment, the text, where it's from, and Edit. */
export function NoteRow({
  body,
  caption,
  time,
  maxLength,
  isSaving,
  onEdit,
  onDelete,
}: NoteRowProps) {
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
    <li className="@container rounded-lg border border-border bg-background p-4">
      <div className={cn('flex items-start gap-x-4 gap-y-2', time && 'flex-wrap @md:flex-nowrap')}>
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
        <div
          className={cn(
            'min-w-0 flex-1',
            // In a narrow panel the text gets the whole width, under its time and Edit.
            time && 'order-last basis-full @md:order-none @md:basis-0',
          )}
        >
          {isEditing ? (
            <>
              <label htmlFor={`${id}-edit`} className="sr-only">
                Edit note
              </label>
              <textarea
                id={`${id}-edit`}
                value={draft}
                maxLength={maxLength}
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
              <p className="text-body wrap-break-word whitespace-pre-line text-foreground">
                {body}
              </p>
              {caption && <p className="mt-1 text-caption text-muted">{caption}</p>}
            </>
          )}
        </div>
        {!isEditing && (
          <button
            type="button"
            onClick={() => setDraft(body)}
            aria-label={`Edit note: ${body}`}
            className="ml-auto shrink-0 rounded-md px-2 py-1 text-body font-bold text-heading focus-visible:outline-2 focus-visible:outline-focus"
          >
            Edit
          </button>
        )}
      </div>
    </li>
  );
}
