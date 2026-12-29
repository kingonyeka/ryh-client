'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { useNow } from '@/hooks/useNow';
import { useRequireAccount } from '@/hooks/useRequireAccount';
import { saveFile } from '@/lib/save-file';

import { useMyNotes } from '../hooks/useMyNotes';
import { NOTE_PARAM, NOTES_HREF, parseTab, SOURCE_PARAM, type NoteTab } from '../links';
import { findNote, viewNotes } from '../merge-notes';
import { NOTES_FILENAME, notesText } from '../notes-text';
import type { MyNote, NoteGroup, NoteKind, NoteOrder } from '../types';
import { DeleteNoteDialog } from './DeleteNoteDialog';
import { NoteDialog } from './NoteDialog';
import { NoteDrawer } from './NoteDrawer';
import { groupTitleId } from './NoteGroupCard';
import { NotesAside } from './NotesAside';
import { NotesEmpty } from './NotesEmpty';
import { NotesHeader } from './NotesHeader';
import { NotesList } from './NotesList';
import { NOTES_GRID_CLASSES, NOTES_MAIN_CLASSES, NotesSkeleton } from './NotesSkeleton';
import { NotesToolbar } from './NotesToolbar';
import { RetryAlert } from './RetryAlert';

const KIND_OF_TAB: Record<NoteTab, NoteKind> = {
  courses: 'lesson',
  consultations: 'consultation',
  classes: 'class',
};

/** MN·01–05 `/notes`: every note, from lessons, consultations and classes, in one place. */
export function NotesScreen() {
  const router = useRouter();
  const params = useSearchParams();
  const tab = parseTab(params.get(SOURCE_PARAM));
  const noteId = params.get(NOTE_PARAM);
  const query = params.toString();
  const account = useRequireAccount(query ? `${NOTES_HREF}?${query}` : NOTES_HREF);
  const notes = useMyNotes(Boolean(account.data));
  const now = useNow();
  // Not in the address: what they search for can be about their health.
  const [search, setSearch] = useState('');
  const [order, setOrder] = useState<NoteOrder>('newest');
  const [expanded, setExpanded] = useState<string[]>([]);
  const [spot, setSpot] = useState<string>();
  const [isWriting, setIsWriting] = useState(false);
  const [toDelete, setToDelete] = useState<MyNote>();
  const { groups, counts, hasFailed } = notes;
  const isLoading = notes.isLoading || !now;
  const isEmpty = !isLoading && !hasFailed && counts.all === 0;
  const open = findNote(groups, noteId);

  // "2 more notes from this call": move there once its tab shows and the open note has closed.
  useEffect(() => {
    if (spot && !noteId && tab === 'consultations') {
      document.getElementById(groupTitleId(spot))?.focus();
    }
  }, [spot, noteId, tab]);

  /** The tab and the open note are in the address, so Back and a refresh keep them. */
  function go(next: { tab: NoteTab | undefined; note?: string }) {
    const search = new URLSearchParams({
      ...(next.tab && { [SOURCE_PARAM]: next.tab }),
      ...(next.note && { [NOTE_PARAM]: next.note }),
    }).toString();
    router.replace(search ? `${NOTES_HREF}?${search}` : NOTES_HREF, { scroll: false });
  }

  const openNote = (note: MyNote) => go({ tab, note: note.id });
  const expand = (groupId: string) => setExpanded((ids) => [...ids, groupId]);

  function showGroup(group: NoteGroup) {
    setSearch('');
    expand(group.id);
    setSpot(group.id);
    go({ tab: 'consultations' });
  }

  function handleDownload(current: Date) {
    const text = notesText(groups, { now: current, isPartial: hasFailed });
    saveFile(new Blob([text], { type: 'text/plain;charset=utf-8' }), NOTES_FILENAME);
  }

  function content(current: Date) {
    return (
      <>
        <NotesToolbar
          counts={counts}
          tab={tab}
          onTab={(next) => {
            setSpot(undefined);
            go({ tab: next });
          }}
          search={search}
          onSearch={setSearch}
          order={order}
          onOrder={setOrder}
        />
        <div className={NOTES_GRID_CLASSES}>
          {isEmpty ? (
            <NotesEmpty onNewNote={() => setIsWriting(true)} />
          ) : (
            counts.all > 0 && (
              <NotesList
                groups={viewNotes(groups, { source: tab, search, order })}
                tab={tab}
                search={search}
                order={order}
                now={current}
                expanded={expanded}
                onExpand={expand}
                onOpen={openNote}
                onDelete={setToDelete}
                onClearSearch={() => setSearch('')}
              />
            )
          )}
          {(isEmpty || counts.all > 0) && (
            <NotesAside groups={groups} counts={counts} now={current} onShowGroup={showGroup} />
          )}
        </div>
        <NoteDialog
          isOpen={isWriting}
          onClose={() => setIsWriting(false)}
          now={current}
          initialKind={tab && KIND_OF_TAB[tab]}
        />
      </>
    );
  }

  return (
    <main className={NOTES_MAIN_CLASSES}>
      <NotesHeader>
        <Button
          variant="secondary"
          size="md"
          disabled={isLoading || counts.all === 0}
          onClick={() => now && handleDownload(now)}
        >
          Download all
        </Button>
        <Button size="md" disabled={isLoading} onClick={() => setIsWriting(true)}>
          New note
        </Button>
      </NotesHeader>
      {account.isLoadingError ? (
        <RetryAlert title="We couldn't load your account" onRetry={() => void account.refetch()} />
      ) : (
        <>
          {hasFailed && (
            <RetryAlert
              title={
                counts.all > 0 ? "Some of your notes didn't load" : "We couldn't load your notes"
              }
              isRetrying={notes.isRetrying}
              onRetry={notes.retry}
            />
          )}
          {noteId && !isLoading && !hasFailed && !open && (
            <Alert tone="info" title="That note isn't here any more" className="mt-6">
              It may have been deleted.
            </Alert>
          )}
          {isLoading ? <NotesSkeleton /> : content(now)}
        </>
      )}
      <NoteDrawer open={open} onClose={() => go({ tab })} onShowGroup={showGroup} />
      <DeleteNoteDialog
        note={toDelete}
        onClose={() => setToDelete(undefined)}
        onDeleted={() => setToDelete(undefined)}
      />
    </main>
  );
}
