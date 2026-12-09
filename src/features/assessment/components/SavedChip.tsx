import { cn } from '@/lib/utils';

import type { SaveStatus } from '../hooks/useAnswerSaver';

const CHIP_CLASSES = 'inline-flex h-7 items-center gap-2 rounded-md px-2 text-caption font-medium';

/** "Saved" once this answer is on the server (P2·02); "Saving…" while it goes (not designed). */
export function SavedChip({ status }: { status: SaveStatus }) {
  return (
    <p role="status" className="min-h-7 shrink-0">
      {status === 'saved' && (
        <span className={cn(CHIP_CLASSES, 'bg-success-50 text-success-800')}>
          <span aria-hidden="true" className="size-2 rounded-full bg-success-500" />
          Saved
        </span>
      )}
      {status === 'saving' && (
        <span className={cn(CHIP_CLASSES, 'bg-slate-100 text-muted')}>Saving…</span>
      )}
    </p>
  );
}
