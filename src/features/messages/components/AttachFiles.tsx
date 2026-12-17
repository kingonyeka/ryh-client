'use client';

import { CloseIcon, DocumentIcon, PaperclipIcon, SpinnerIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import { ACCEPTED_FILES, MAX_FILES, type Attachments } from '../hooks/useAttachments';

/** A paper clip that opens the file picker. */
export function AttachButton({ attachments: { add, isFull } }: { attachments: Attachments }) {
  return (
    <label
      className={cn(
        'relative flex size-11 shrink-0 items-center justify-center rounded-md text-muted has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus',
        isFull ? 'cursor-not-allowed opacity-50' : 'press hover:bg-action-hover',
      )}
    >
      <PaperclipIcon />
      <span className="sr-only">Attach files</span>
      <input
        type="file"
        multiple
        accept={ACCEPTED_FILES}
        disabled={isFull}
        onChange={(event) => {
          add(Array.from(event.target.files ?? []));
          // So the same file can be picked again after it's removed.
          event.target.value = '';
        }}
        className="sr-only"
      />
    </label>
  );
}

/** The files on the message being written, with what went wrong with each. */
export function DraftFiles({ attachments }: { attachments: Attachments }) {
  const { files, remove, isFull } = attachments;
  if (files.length === 0) return null;

  return (
    <div>
      <ul aria-label="Attached files" className="flex flex-col gap-2">
        {files.map(({ key, name, status, error }) => (
          <li
            key={key}
            className={cn(
              'flex items-center gap-2 rounded-md border px-3 py-1.5 text-caption',
              error ? 'border-error-field bg-error-subtle' : 'border-border bg-background',
            )}
          >
            {status === 'uploading' ? (
              <SpinnerIcon className="size-4" />
            ) : (
              <DocumentIcon className="size-4" />
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-heading">{name}</p>
              {error && (
                <p role="alert" className="text-error-strong">
                  {error}
                </p>
              )}
              {status === 'uploading' && (
                <p role="status" className="sr-only">
                  Uploading
                </p>
              )}
            </div>
            <button
              type="button"
              aria-label={`Remove ${name}`}
              onClick={() => remove(key)}
              className="flex size-8 shrink-0 press items-center justify-center rounded-md text-heading hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              <CloseIcon className="size-3" />
            </button>
          </li>
        ))}
      </ul>
      {isFull && (
        <p className="mt-2 text-caption text-muted">
          That&apos;s the most a message can carry: {MAX_FILES} files.
        </p>
      )}
    </div>
  );
}
