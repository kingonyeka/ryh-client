import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';

import { NotesHeader } from './NotesHeader';

export const NOTES_MAIN_CLASSES = 'flex-1 px-6 pt-10 pb-10 md:px-8 md:pb-20 lg:px-page';
/** The list and its side column, which goes under the list below 1200px. */
export const NOTES_GRID_CLASSES =
  'mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22.5rem]';

const CARD_CLASSES = 'rounded-lg border border-border bg-background';
const ROWS = [0, 1, 2];

function GroupSkeleton() {
  return (
    <div className={CARD_CLASSES}>
      <div className="flex h-18 items-center gap-3 rounded-t-lg bg-surface px-4 md:px-6">
        <Skeleton tone="page" className="size-8 shrink-0" />
        <div className="min-w-0 flex-1">
          <Skeleton tone="page" className="h-5 w-56 max-w-full rounded-sm" />
          <Skeleton tone="page" className="mt-2 h-3 w-40 max-w-full rounded-sm" />
        </div>
      </div>
      {ROWS.map((row) => (
        <div
          key={row}
          className="flex min-h-19 items-center gap-4 border-t border-border px-4 md:px-6"
        >
          <Skeleton className="h-6 w-18 shrink-0 rounded-sm" />
          <div className="min-w-0 flex-1">
            <Skeleton className="h-4 w-80 max-w-full rounded-sm" />
            <Skeleton className="mt-2 h-3 w-48 max-w-full rounded-sm" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** The toolbar, two groups and the side column, before the notes load. */
export function NotesSkeleton() {
  return (
    <SkeletonGroup label="Loading your notes">
      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:justify-between">
        <Skeleton tone="page" className="h-11 w-full lg:w-140" />
        <Skeleton tone="page" className="h-11 w-full lg:w-106" />
      </div>
      <div className={NOTES_GRID_CLASSES}>
        <div>
          <Skeleton tone="page" className="h-5 w-36 rounded-sm" />
          <div className="mt-5 flex flex-col gap-5">
            <GroupSkeleton />
            <GroupSkeleton />
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <div className={`${CARD_CLASSES} p-5`}>
            <Skeleton className="h-5 w-52 max-w-full rounded-sm" />
            {ROWS.map((row) => (
              <div key={row} className="flex h-13 items-center gap-3">
                <Skeleton className="size-7" />
                <Skeleton className="h-4 w-28 rounded-sm" />
              </div>
            ))}
          </div>
          <Skeleton tone="brand" className="h-38 rounded-lg" />
        </div>
      </div>
    </SkeletonGroup>
  );
}

/** The whole page, while its code loads. */
export function NotesPageSkeleton() {
  return (
    <main className={NOTES_MAIN_CLASSES}>
      <NotesHeader />
      <NotesSkeleton />
    </main>
  );
}
