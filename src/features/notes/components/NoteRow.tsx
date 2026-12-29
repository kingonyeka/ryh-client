'use client';

import Link from 'next/link';

import { MoreSquareIcon, PencilIcon, TrashIcon } from '@/components/ui/icons';
import { useMenu } from '@/hooks/useMenu';
import { cn } from '@/lib/utils';

import { noteDetail } from '../note-format';
import { ACCENT_LINK_CLASSES } from '../note-style';
import type { MyNote } from '../types';
import { NoteTag } from './NoteTag';

const ITEM_CLASSES =
  'flex h-10 w-full items-center gap-3 px-4 text-left text-body-sm hover:bg-action-hover focus-visible:bg-action-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus';

type NoteActions = { onOpen: (note: MyNote) => void; onDelete: (note: MyNote) => void };

function NoteMenu({ note, onOpen, onDelete }: { note: MyNote } & NoteActions) {
  const { isOpen, close, buttonRef, menuRef, buttonProps, menuProps } = useMenu();

  function choose(action: (note: MyNote) => void) {
    close();
    // Focus goes back here once the panel or dialog closes.
    buttonRef.current?.focus();
    action(note);
  }

  return (
    <div className="relative -m-2.5">
      <button
        ref={buttonRef}
        {...buttonProps}
        aria-label={`More options for “${note.body}”`}
        className="flex size-11 press items-center justify-center rounded-md text-heading hover:bg-action-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus"
      >
        <MoreSquareIcon className="size-6" />
      </button>
      {isOpen && (
        <div
          ref={menuRef}
          {...menuProps}
          className="absolute top-full right-0 z-10 min-w-36 rounded-lg bg-background py-1 shadow-raised"
        >
          <button
            type="button"
            role="menuitem"
            tabIndex={-1}
            onClick={() => choose(onOpen)}
            className={cn(ITEM_CLASSES, 'text-foreground')}
          >
            <PencilIcon className="size-5" />
            Edit
          </button>
          <button
            type="button"
            role="menuitem"
            tabIndex={-1}
            onClick={() => choose(onDelete)}
            className={cn(ITEM_CLASSES, 'text-error-600')}
          >
            <TrashIcon className="size-5" />
            Delete
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * One note (MN·01): its moment, the text, where it's from, and the way back to it. In a narrow
 * card the tag and the menu share the first line, with the text and the link under them.
 */
export function NoteRow({ note, now, ...actions }: { note: MyNote; now: Date } & NoteActions) {
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 border-t border-border px-4 py-4 @xl:min-h-19 @xl:grid-cols-[4.5rem_minmax(0,1fr)_auto_auto] @xl:px-6 @xl:py-3">
      <NoteTag note={note} className="w-18" />
      <div className="col-span-2 row-start-2 min-w-0 @xl:col-span-1 @xl:row-start-auto">
        <p className="line-clamp-2 max-w-180 text-body-compact wrap-break-word text-foreground">
          {note.body}
        </p>
        <p className="mt-1 text-caption text-muted">{noteDetail(note, now)}</p>
      </div>
      {/* Named with the note, so a list of links says which note each one goes to. */}
      <div className="col-span-2 row-start-3 flex @xl:col-span-1 @xl:row-start-auto">
        {note.moment ? (
          <Link href={note.moment.href} className={ACCENT_LINK_CLASSES}>
            Go to {note.moment.label}
            <span className="sr-only">: {note.body}</span>
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => actions.onOpen(note)}
            className={ACCENT_LINK_CLASSES}
          >
            Open note<span className="sr-only">: {note.body}</span>
          </button>
        )}
      </div>
      <div className="col-start-2 row-start-1 @xl:col-start-auto @xl:row-start-auto">
        <NoteMenu note={note} {...actions} />
      </div>
    </li>
  );
}
