'use client';

import { Button } from '@/components/ui/Button';

import type { NoteTab } from '../links';
import { noteCount, tabSummary } from '../note-format';
import type { MyNote, NoteGroup, NoteOrder } from '../types';
import { NoteGroupCard } from './NoteGroupCard';

const EMPTY_TAB: Record<NoteTab, string> = {
  courses: 'No notes from your lessons yet.',
  consultations: 'No notes from your consultations yet.',
  classes: 'No notes from your coaching classes yet.',
};

type NotesListProps = {
  /** What the tab, the search and the order leave. */
  groups: readonly NoteGroup[];
  tab: NoteTab | undefined;
  search: string;
  order: NoteOrder;
  now: Date;
  expanded: readonly string[];
  onExpand: (groupId: string) => void;
  onOpen: (note: MyNote) => void;
  onDelete: (note: MyNote) => void;
  onClearSearch: () => void;
};

/** The line that says what's shown, then a card per course, consultation and class. */
export function NotesList({
  groups,
  tab,
  search,
  order,
  now,
  expanded,
  onExpand,
  onOpen,
  onDelete,
  onClearSearch,
}: NotesListProps) {
  const query = search.trim();
  const count = groups.reduce((sum, group) => sum + group.notes.length, 0);

  function summary() {
    if (query && count === 0) return `No notes match “${query}”`;
    if (query) return `${noteCount(count)} ${count === 1 ? 'matches' : 'match'} “${query}”`;
    if (tab && count === 0) return EMPTY_TAB[tab];
    return tab ? tabSummary(groups, tab) : `Showing ${order} first`;
  }

  return (
    <div>
      <p role="status" className="text-label font-semibold wrap-break-word text-muted">
        {summary()}
      </p>
      {query && count === 0 && (
        <Button variant="secondary" size="sm" onClick={onClearSearch} className="mt-4">
          Clear search
        </Button>
      )}
      <div className="mt-5 flex flex-col gap-5">
        {groups.map((group) => (
          <NoteGroupCard
            key={group.id}
            group={group}
            now={now}
            // A search shows everything it found.
            isExpanded={Boolean(query) || expanded.includes(group.id)}
            onExpand={onExpand}
            onOpen={onOpen}
            onDelete={onDelete}
          />
        ))}
      </div>
    </div>
  );
}
