'use client';

import Link from 'next/link';
import { useState } from 'react';

import { ButtonLink } from '@/components/ui/ButtonLink';
import { DocumentIcon, PlusIcon } from '@/components/ui/icons';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { useNow } from '@/hooks/useNow';
import { cn } from '@/lib/utils';

import { useMyNotes } from '../hooks/useMyNotes';
import { NOTES_HREF, noteHref } from '../links';
import { homeNotes } from '../merge-notes';
import { noteCount, noteDay } from '../note-format';
import { ACCENT_LINK_CLASSES } from '../note-style';
import type { MyNote } from '../types';
import { NoteDialog } from './NoteDialog';
import { NoteTag } from './NoteTag';

const TITLE_ID = 'home-notes-title';
const CARD_CLASSES = 'rounded-lg border border-border bg-background p-5 md:p-6';
const GRID_CLASSES = 'mt-4 grid gap-4 md:grid-cols-3';
const CARDS = [0, 1, 2];

function NoteCard({ note, now }: { note: MyNote; now: Date }) {
  return (
    <li className="flex min-h-34 flex-col rounded-md border border-border bg-surface p-4">
      <div className="flex min-w-0 items-center gap-2">
        <NoteTag note={note} className={cn('shrink-0 px-2', !note.moment && 'bg-background')} />
        <span className="truncate text-eyebrow font-normal text-muted">
          {note.source === 'classes' ? `Live class · ${note.place}` : note.place}
        </span>
      </div>
      <p className="mt-2 mb-2 line-clamp-2 text-body wrap-break-word text-foreground">
        {note.body}
      </p>
      <div className="mt-auto flex items-center justify-between gap-3">
        <span className="text-eyebrow font-normal text-muted">{noteDay(note.createdAt, now)}</span>
        <Link href={note.moment?.href ?? noteHref(note.id)} className={ACCENT_LINK_CLASSES}>
          {note.moment ? `Go to ${note.moment.label}` : 'Open note'}
          <span className="sr-only">: {note.body}</span>
        </Link>
      </div>
    </li>
  );
}

function CardSkeleton({ isNewMember }: { isNewMember: boolean }) {
  return (
    <>
      <div className="flex items-center gap-5">
        {isNewMember && <Skeleton className="size-12 shrink-0 rounded-lg" />}
        <div className="min-w-0 flex-1">
          <Skeleton className="h-7 w-36 rounded-sm" />
          <Skeleton className="mt-2 h-4 w-56 max-w-full rounded-sm" />
        </div>
        <Skeleton className="hidden h-10 w-34 md:block" />
      </div>
      {!isNewMember && (
        <div className={GRID_CLASSES}>
          {CARDS.map((card) => (
            <Skeleton key={card} className="h-34" />
          ))}
        </div>
      )}
    </>
  );
}

type HomeNotesCardProps = {
  /** New members most likely have none, so the skeleton is the short card. */
  isNewMember?: boolean;
  className?: string;
};

/**
 * Home's "Your notes" (MN·06), or how to start when there are none (MN·07). Left out when notes
 * can't load, so Home still works.
 */
export function HomeNotesCard({ isNewMember = false, className }: HomeNotesCardProps) {
  const { groups, counts, isLoading, hasFailed } = useMyNotes();
  const now = useNow();
  const [isWriting, setIsWriting] = useState(false);

  if (isLoading || !now) {
    return (
      <SkeletonGroup label="Loading your notes" className={cn(CARD_CLASSES, className)}>
        <CardSkeleton isNewMember={isNewMember} />
      </SkeletonGroup>
    );
  }
  if (hasFailed && counts.all === 0) return null;

  if (counts.all === 0) {
    return (
      <section
        aria-labelledby={TITLE_ID}
        className={cn(CARD_CLASSES, 'flex flex-col gap-5 md:flex-row md:items-center', className)}
      >
        <div className="flex flex-1 items-start gap-5 md:items-center">
          <span
            aria-hidden="true"
            className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-accent-subtle text-accent"
          >
            <DocumentIcon className="size-6" />
          </span>
          <div>
            <h2 id={TITLE_ID} className="text-h1-mobile text-heading">
              Your notes
            </h2>
            <p className="mt-1 text-body text-muted">
              No notes yet. Notes you write in lessons, coaching classes and consultations will show
              up here.
            </p>
          </div>
        </div>
        <ButtonLink href={NOTES_HREF} variant="secondary" size="sm" className="md:w-46">
          How notes work
        </ButtonLink>
      </section>
    );
  }

  return (
    <section aria-labelledby={TITLE_ID} className={cn(CARD_CLASSES, className)}>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 id={TITLE_ID} className="text-h1-mobile text-heading">
            Your notes
          </h2>
          {/* A count that leaves some out would be wrong. */}
          {!hasFailed && <p className="text-caption text-muted">{noteCount(counts.all)} added</p>}
        </div>
        <div className="flex items-center justify-between gap-4 md:gap-6">
          <button
            type="button"
            onClick={() => setIsWriting(true)}
            className="flex h-10 press items-center gap-2 rounded-md text-body font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            <span
              aria-hidden="true"
              className="flex size-4 items-center justify-center rounded-sm border border-current"
            >
              <PlusIcon className="size-3" />
            </span>
            New note
          </button>
          <ButtonLink href={NOTES_HREF} variant="secondary" size="sm" className="px-6">
            See all notes
          </ButtonLink>
        </div>
      </div>
      <ul className={GRID_CLASSES}>
        {homeNotes(groups).map((note) => (
          <NoteCard key={note.id} note={note} now={now} />
        ))}
      </ul>
      <NoteDialog isOpen={isWriting} onClose={() => setIsWriting(false)} now={now} />
    </section>
  );
}
