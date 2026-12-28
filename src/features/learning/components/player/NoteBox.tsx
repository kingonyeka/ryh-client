import { useId } from 'react';

import { Button } from '@/components/ui/Button';
import { ClockIcon } from '@/components/ui/icons';

import { clock } from '../../course-format';

type NoteBoxProps = {
  draft: string;
  /** The second of the video the note is about; undefined where nothing is timed. */
  time: number | undefined;
  maxLength: number;
  isSaving: boolean;
  onFocus?: () => void;
  onChange: (text: string) => void;
  onCancel: () => void;
  onSave: () => void;
};

/** The box to write a note in, with its moment in the video (L·A5). */
export function NoteBox({
  draft,
  time,
  maxLength,
  isSaving,
  onFocus,
  onChange,
  onCancel,
  onSave,
}: NoteBoxProps) {
  const id = useId();

  return (
    <div className="rounded-lg border border-primary bg-background p-4">
      <div className="flex items-start gap-3">
        {time !== undefined && (
          <span className="flex shrink-0 items-center gap-1 rounded-md bg-orange-100 px-2 py-1 text-caption font-bold text-accent">
            <ClockIcon className="size-4" />
            <span className="sr-only">At </span>
            {clock(time)}
          </span>
        )}
        <label htmlFor={id} className="sr-only">
          Add a note
        </label>
        <textarea
          id={id}
          value={draft}
          maxLength={maxLength}
          rows={2}
          // Text typed while it saves would be cleared with the rest.
          readOnly={isSaving}
          onFocus={onFocus}
          onChange={(event) => onChange(event.target.value)}
          placeholder={time === undefined ? 'Add a note…' : 'Add a note at this moment…'}
          className="min-h-12 w-full resize-y bg-transparent text-body text-foreground placeholder:text-muted focus-visible:outline-none"
        />
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-caption text-muted">Only you can see your notes</p>
        <div className="flex gap-2">
          <Button variant="tertiary" size="sm" onClick={onCancel} disabled={!draft || isSaving}>
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={onSave}
            disabled={!draft.trim()}
            isLoading={isSaving}
            loadingLabel="Saving your note…"
          >
            Save note
          </Button>
        </div>
      </div>
    </div>
  );
}
