'use client';

import { useId } from 'react';

import { ChipButton } from '@/components/ui/ChipButton';
import { ChevronDownIcon } from '@/components/ui/icons';
import { SearchField } from '@/components/ui/SearchField';
import { cn } from '@/lib/utils';

import type { NoteTab } from '../links';
import type { NoteCounts } from '../merge-notes';
import { SOURCE_STYLES } from '../note-style';
import type { NoteOrder } from '../types';

const TABS: readonly (NoteTab | undefined)[] = [undefined, 'courses', 'consultations', 'classes'];

type NotesToolbarProps = {
  counts: NoteCounts;
  tab: NoteTab | undefined;
  onTab: (tab: NoteTab | undefined) => void;
  search: string;
  onSearch: (search: string) => void;
  order: NoteOrder;
  onOrder: (order: NoteOrder) => void;
};

/** The tabs with their counts, the search and the order. */
export function NotesToolbar({
  counts,
  tab,
  onTab,
  search,
  onSearch,
  order,
  onOrder,
}: NotesToolbarProps) {
  const orderId = useId();

  return (
    <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
      <div
        role="group"
        aria-label="Show notes from"
        // Scrolls sideways on phones; the padding keeps the focus ring from being cut off.
        className="-mx-6 -my-1 scrollbar-none flex min-w-0 gap-3 overflow-x-auto px-6 py-1 md:-mx-1 md:flex-1 md:px-1"
      >
        {TABS.map((item) => (
          <ChipButton
            key={item ?? 'all'}
            isSelected={tab === item}
            onClick={() => onTab(item)}
            className={cn(
              'px-3 font-semibold md:max-w-46 md:grow',
              tab !== item && 'border-transparent bg-transparent',
            )}
          >
            {item ? SOURCE_STYLES[item].label : 'All'} · {counts[item ?? 'all']}
          </ChipButton>
        ))}
      </div>
      <div className="flex shrink-0 gap-3">
        <SearchField
          label="Search your notes"
          placeholder="Search your notes"
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          disabled={counts.all === 0}
          autoComplete="off"
          className="min-w-0 flex-1 has-disabled:opacity-60 lg:w-70 lg:flex-none"
          inputClassName="h-11"
        />
        <div className="relative shrink-0">
          <label htmlFor={orderId} className="sr-only">
            Order
          </label>
          <select
            id={orderId}
            value={order}
            onChange={(event) => onOrder(event.target.value === 'oldest' ? 'oldest' : 'newest')}
            className="h-11 cursor-pointer appearance-none rounded-md border border-border bg-background pr-10 pl-4 text-body-compact text-action-text focus:border-border-focus focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
          <ChevronDownIcon className="pointer-events-none absolute inset-y-0 right-4 my-auto size-4 text-action-text" />
        </div>
      </div>
    </div>
  );
}
