'use client';

import Link from 'next/link';

import { VideoIcon } from '@/components/ui/icons';

import { groupDetail, groupWord, noteCount } from '../note-format';
import { ACCENT_LINK_CLASSES } from '../note-style';
import type { MyNote, NoteGroup } from '../types';
import { NoteRow } from './NoteRow';
import { SourceTile } from './SourceTile';

/** MN·01 shows three from each, then "Show 11 more". */
const FIRST_ROWS = 3;

/** The heading's id, so a link can move to the group. */
export const groupTitleId = (groupId: string) => `notes-${groupId}`;

type NoteGroupCardProps = {
  group: NoteGroup;
  now: Date;
  isExpanded: boolean;
  onExpand: (groupId: string) => void;
  onOpen: (note: MyNote) => void;
  onDelete: (note: MyNote) => void;
};

/** The notes from one course, consultation or class. */
export function NoteGroupCard({
  group,
  now,
  isExpanded,
  onExpand,
  onOpen,
  onDelete,
}: NoteGroupCardProps) {
  const titleId = groupTitleId(group.id);
  const shown = isExpanded ? group.notes : group.notes.slice(0, FIRST_ROWS);
  const hidden = group.notes.length - shown.length;

  return (
    <section
      aria-labelledby={titleId}
      className="@container rounded-lg border border-border bg-background"
    >
      <div className="flex min-h-18 flex-wrap items-center gap-x-3 gap-y-1 rounded-t-lg bg-surface px-4 py-3 @xl:px-6">
        <SourceTile
          source={group.source}
          icon={group.source === 'classes' ? VideoIcon : undefined}
        />
        <div className="min-w-0 flex-1">
          <h2
            id={titleId}
            tabIndex={-1}
            className="scroll-mt-24 text-body-md font-bold text-heading focus-visible:outline-none"
          >
            {group.title}
          </h2>
          <p className="text-caption text-muted">{groupDetail(group, now)}</p>
        </div>
        {group.link && (
          // On its own line in a narrow card, so it doesn't squeeze the title.
          <div className="flex basis-full pl-11 @xl:basis-auto @xl:pl-0">
            <Link href={group.link.href} className={ACCENT_LINK_CLASSES}>
              {group.link.label}
              <span className="sr-only">: {group.place ?? group.title}</span>
            </Link>
          </div>
        )}
      </div>
      <ul>
        {shown.map((note) => (
          <NoteRow key={note.id} note={note} now={now} onOpen={onOpen} onDelete={onDelete} />
        ))}
      </ul>
      {hidden > 0 && (
        <button
          type="button"
          onClick={() => onExpand(group.id)}
          className="h-12 w-full rounded-b-lg border-t border-border text-caption font-semibold text-accent hover:bg-action-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus"
        >
          Show {hidden} more {noteCount(hidden).split(' ')[1]} from this {groupWord(group.source)}
        </button>
      )}
    </section>
  );
}
