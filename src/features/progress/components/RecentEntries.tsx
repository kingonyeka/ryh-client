import Link from 'next/link';

import { ArrowRightIcon, InfoIcon } from '@/components/ui/icons';
import { formatClock, formatDay } from '@/lib/dates';
import { cn } from '@/lib/utils';

import { changeText } from '../journey';
import { WEIGHT_ENTRIES_HREF } from '../links';
import type { WeightEntry } from '../schemas';
import { formatWeight, type WeightUnit } from '../units';

/** "−1.0": green when down, grey when up or the same. */
export function ChangeChip({ entry, unit }: { entry: WeightEntry; unit: WeightUnit }) {
  const text = changeText(entry, unit);
  if (!text || entry.changeKg === null) return null;
  return (
    <span
      className={cn(
        'rounded-sm px-2 py-1 text-caption font-semibold',
        entry.changeKg < 0 ? 'bg-success-25 text-success-strong' : 'bg-slate-100 text-muted',
      )}
    >
      {text.replace(` ${unit}`, '')}
    </span>
  );
}

/** WJ·01's right card: the last four weigh-ins and a link to them all. */
export function RecentEntries({
  entries,
  unit,
}: {
  entries: readonly WeightEntry[];
  unit: WeightUnit;
}) {
  return (
    <section
      aria-labelledby="recent-entries"
      className="rounded-lg border border-border bg-background p-6"
    >
      <div className="flex items-center justify-between gap-4">
        <h2 id="recent-entries" className="text-title text-heading">
          Recent entries
        </h2>
        <Link
          href={WEIGHT_ENTRIES_HREF}
          className="flex items-center gap-1 rounded-sm text-body font-semibold text-heading hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          See all entries
          <ArrowRightIcon className="size-4" />
        </Link>
      </div>
      {entries.length === 0 ? (
        <p className="mt-4 text-body text-muted">Your weigh-ins show here.</p>
      ) : (
        <ul className="mt-3 divide-y divide-border">
          {entries.map((entry) => (
            <li key={entry.id} className="flex items-center gap-3 py-3">
              <div className="flex-1">
                <p className="text-body font-semibold text-heading">{formatDay(entry.takenAt)}</p>
                <p className="text-caption text-muted">{formatClock(entry.takenAt)}</p>
              </div>
              <p className="text-body-lg font-semibold text-heading">
                {formatWeight(entry.weightKg, unit)}
              </p>
              <span className="w-14 text-right">
                <ChangeChip entry={entry} unit={unit} />
              </span>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-4 flex items-start gap-3 rounded-md bg-warning-50 p-4 text-body-sm text-heading">
        <InfoIcon className="mt-0.5 size-5 shrink-0" />
        Your trend matters more than any single day.
      </p>
    </section>
  );
}
