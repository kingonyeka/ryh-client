import { DocumentIcon, PencilIcon, StarIcon } from '@/components/ui/icons';
import { formatClock, formatDay } from '@/lib/dates';
import { cn } from '@/lib/utils';

import { changeText } from '../journey';
import type { WeightEntry } from '../schemas';
import { formatWeight, type WeightUnit } from '../units';
import { FEELING_LABELS } from './EntryFields';

const EDIT_CLASSES =
  'flex size-10 press items-center justify-center rounded-md border border-border-field bg-background text-heading hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

const CELL = 'px-4 py-3 md:px-6';
const DASH = <span aria-label="None">—</span>;

type RowsProps = {
  entries: readonly WeightEntry[];
  unit: WeightUnit;
  onEdit: (entry: WeightEntry) => void;
};

/**
 * The API marks every entry that was the lowest so far; the frame shows "New low" on the newest
 * only, so earlier ones don't all shout.
 */
function Flags({ entry, isNewest }: { entry: WeightEntry; isNewest: boolean }) {
  if (entry.isNewLow && isNewest) {
    return (
      <span className="flex items-center gap-1 rounded-sm bg-orange-50 px-2 py-0.5 text-caption font-semibold text-orange-700">
        <StarIcon className="size-3.5" />
        New low
      </span>
    );
  }
  if (entry.changeKg === null) {
    return (
      <span className="rounded-sm border border-heading px-2 py-0.5 text-caption font-bold text-heading">
        Start
      </span>
    );
  }
  return null;
}

function Change({ entry, unit }: { entry: WeightEntry; unit: WeightUnit }) {
  const text = changeText(entry, unit);
  if (!text || entry.changeKg === null) return DASH;
  return (
    <span
      className={cn('font-semibold', entry.changeKg < 0 ? 'text-success-strong' : 'text-muted')}
    >
      {text}
    </span>
  );
}

function Feeling({ entry }: { entry: WeightEntry }) {
  if (!entry.feeling) return DASH;
  return (
    <span className="rounded-sm border border-heading px-2 py-0.5 text-caption font-semibold text-heading">
      {FEELING_LABELS[entry.feeling]}
    </span>
  );
}

function Note({ entry }: { entry: WeightEntry }) {
  if (!entry.note) return DASH;
  return (
    <span
      title={entry.note}
      className="inline-flex size-8 items-center justify-center rounded-full bg-slate-100 text-muted"
    >
      <DocumentIcon className="size-4" />
      <span className="sr-only">Note: {entry.note}</span>
    </span>
  );
}

function EditButton({
  entry,
  onEdit,
}: {
  entry: WeightEntry;
  onEdit: (entry: WeightEntry) => void;
}) {
  return (
    <button
      type="button"
      aria-label={`Edit the entry of ${formatDay(entry.takenAt)}, ${formatClock(entry.takenAt)}`}
      onClick={() => onEdit(entry)}
      className={EDIT_CLASSES}
    >
      <PencilIcon className="size-4" />
    </button>
  );
}

/** WJ·05 from 768px: the table, as drawn. */
export function EntryTable({ entries, unit, onEdit }: RowsProps) {
  return (
    <table className="w-full text-left text-body">
      <thead className="bg-slate-100 text-body-sm text-muted">
        <tr>
          {['Date', 'Weight', 'Change', 'Waist', 'Feeling', 'Note'].map((heading) => (
            <th key={heading} scope="col" className={cn(CELL, 'py-4 font-semibold')}>
              {heading}
            </th>
          ))}
          <th scope="col" className={CELL}>
            <span className="sr-only">Edit</span>
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-border">
        {entries.map((entry) => (
          <tr key={entry.id}>
            <td className={CELL}>
              <span className="block font-semibold text-heading">{formatDay(entry.takenAt)}</span>
              <span className="block text-caption text-muted">{formatClock(entry.takenAt)}</span>
            </td>
            <td className={CELL}>
              <span className="flex items-center gap-2">
                <span className="text-body-lg font-bold text-heading">
                  {formatWeight(entry.weightKg, unit)}
                </span>
                <Flags entry={entry} isNewest={entry === entries[0]} />
              </span>
            </td>
            <td className={CELL}>
              <Change entry={entry} unit={unit} />
            </td>
            <td className={cn(CELL, 'text-heading')}>
              {entry.waistCm === null ? DASH : `${entry.waistCm} cm`}
            </td>
            <td className={CELL}>
              <Feeling entry={entry} />
            </td>
            <td className={CELL}>
              <Note entry={entry} />
            </td>
            <td className={cn(CELL, 'text-right')}>
              <span className="inline-flex">
                <EditButton entry={entry} onEdit={onEdit} />
              </span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** WJ·05 on phones (not designed): one card-row per entry. */
export function EntryList({ entries, unit, onEdit }: RowsProps) {
  return (
    <ul className="divide-y divide-border">
      {entries.map((entry) => (
        <li key={entry.id} className="flex items-start gap-3 p-4">
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-center gap-2">
              <span className="text-body-lg font-bold text-heading">
                {formatWeight(entry.weightKg, unit)}
              </span>
              <Change entry={entry} unit={unit} />
              <Flags entry={entry} isNewest={entry === entries[0]} />
            </p>
            <p className="mt-1 text-body-sm text-muted">
              {formatDay(entry.takenAt)} · {formatClock(entry.takenAt)}
              {entry.waistCm !== null && ` · Waist ${entry.waistCm} cm`}
            </p>
            {(entry.feeling || entry.note) && (
              <p className="mt-2 flex items-center gap-2 text-body-sm text-foreground">
                {entry.feeling && <Feeling entry={entry} />}
                {entry.note && <span className="min-w-0 truncate">{entry.note}</span>}
              </p>
            )}
          </div>
          <EditButton entry={entry} onEdit={onEdit} />
        </li>
      ))}
    </ul>
  );
}
