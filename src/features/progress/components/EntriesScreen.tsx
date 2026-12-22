'use client';

import { useState } from 'react';

import { BackLink } from '@/components/ui/BackLink';
import { Button } from '@/components/ui/Button';
import { DownloadIcon, InfoIcon, ShieldIcon } from '@/components/ui/icons';
import { SelectField } from '@/components/ui/SelectField';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/ToastProvider';
import { useNow } from '@/hooks/useNow';
import { useRequireAccount } from '@/hooks/useRequireAccount';
import { formatDay } from '@/lib/dates';
import { saveFile } from '@/lib/save-file';

import { downloadWeightCsv } from '../api';
import {
  ALL_TIME,
  DEFAULT_RANGE,
  isRange,
  RANGES,
  rangeFor,
  rangeTotals,
  type RangeValue,
} from '../entry-range';
import { useWeightEntries } from '../hooks/useWeight';
import { useWeightUnit } from '../hooks/useWeightUnit';
import { WEIGHT_ENTRIES_HREF, WEIGHT_HREF } from '../links';
import type { WeightEntry } from '../schemas';
import { fromKg } from '../units';
import { EditEntryDrawer } from './EditEntryDrawer';
import { EntryList, EntryTable } from './EntryRows';
import { WeightError } from './WeightStates';

const CSV_NAME = 'my-weight.csv';
const SKELETON_ROWS = 6;
const BOX = 'mt-6 overflow-hidden rounded-lg border border-border bg-background';

function TableSkeleton() {
  return (
    <SkeletonGroup label="Loading your entries" className={BOX}>
      <Skeleton className="h-13 rounded-none" />
      {Array.from({ length: SKELETON_ROWS }, (_, index) => (
        <div key={index} className="flex items-center gap-6 border-t border-border px-6 py-4">
          <Skeleton className="h-10 w-28" />
          <Skeleton className="h-6 w-24" />
          <Skeleton className="hidden h-6 w-20 md:block" />
          <Skeleton className="ml-auto size-10" />
        </div>
      ))}
    </SkeletonGroup>
  );
}

/** "10 entries since Thu 26 Nov · 7.1 kg down" */
function subtitle(entries: readonly WeightEntry[], unit: 'kg' | 'lb') {
  const { count, since, changeKg } = rangeTotals(entries);
  if (!since) return 'No entries in this range';
  const amount = `${fromKg(Math.abs(changeKg), unit).toFixed(1)} ${unit}`;
  const trend = changeKg === 0 ? 'no change' : `${amount} ${changeKg < 0 ? 'down' : 'up'}`;
  return `${count === 1 ? '1 entry' : `${count} entries`} since ${formatDay(since)} · ${trend}`;
}

/** WJ·05 `/progress/weight/entries`: every weigh-in, a range, the CSV and the edit drawer. */
export function EntriesScreen() {
  const account = useRequireAccount(WEIGHT_ENTRIES_HREF);
  const now = useNow();
  const toast = useToast();
  const [range, setRange] = useState<RangeValue>(DEFAULT_RANGE);
  const [editing, setEditing] = useState<WeightEntry>();
  const [isDownloading, setIsDownloading] = useState(false);
  const [unit] = useWeightUnit();
  const query = rangeFor(range, now ?? new Date(0));
  const entries = useWeightEntries(query, Boolean(account.data) && Boolean(now));

  async function download() {
    setIsDownloading(true);
    try {
      const { blob, filename } = await downloadWeightCsv(query);
      saveFile(blob, filename ?? CSV_NAME);
    } catch {
      toast.show({ title: "We couldn't download your entries", description: 'Try again.' });
    } finally {
      setIsDownloading(false);
    }
  }

  function renderBody() {
    if (entries.isLoadingError) {
      return (
        <WeightError title="We couldn't load your entries" onRetry={() => void entries.refetch()} />
      );
    }
    if (!entries.data) return <TableSkeleton />;
    if (entries.data.length === 0) {
      return (
        <div className="mt-6 rounded-lg border border-border bg-background px-6 py-12 text-center">
          <p className="text-body font-semibold text-heading">No weigh-ins in this range</p>
          {range !== ALL_TIME && (
            <Button
              variant="secondary"
              size="sm"
              className="mt-4"
              onClick={() => setRange(ALL_TIME)}
            >
              Show all time
            </Button>
          )}
        </div>
      );
    }
    return (
      <>
        <div className={BOX}>
          <div className="hidden md:block">
            <EntryTable entries={entries.data} unit={unit} onEdit={setEditing} />
          </div>
          <div className="md:hidden">
            <EntryList entries={entries.data} unit={unit} onEdit={setEditing} />
          </div>
        </div>
        <div className="mt-4 flex flex-col gap-2 text-caption text-muted md:flex-row md:justify-between">
          <p className="flex items-start gap-2">
            <InfoIcon className="mt-0.5 size-4 shrink-0" />
            Change is compared with your previous entry. Edits are saved to your history and visible
            to Dr. Dieter.
          </p>
          <p>
            Showing {entries.data.length} of {entries.data.length}
          </p>
        </div>
      </>
    );
  }

  return (
    <main className="flex-1 px-6 pt-8 pb-10 md:px-8 lg:px-page">
      <div className="mx-auto w-full max-w-280">
        <BackLink href={WEIGHT_HREF} label="My weight journey" />
        <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-h2 text-heading md:text-h1">All entries</h1>
            {entries.data ? (
              <p className="mt-1 text-body-lg text-muted">{subtitle(entries.data, unit)}</p>
            ) : (
              <Skeleton tone="page" className="mt-2 h-6 w-72 max-w-full" />
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex h-9 items-center gap-2 rounded-sm bg-success-subtle px-3 text-body-sm font-semibold text-success-strong">
              <ShieldIcon className="size-4" />
              Shared with Dr. Dieter
            </span>
            <SelectField
              label="Show"
              labelClassName="sr-only"
              options={RANGES}
              value={range}
              onChange={(event) => {
                if (isRange(event.target.value)) setRange(event.target.value);
              }}
              className="w-44 [&>div]:mt-0"
              selectClassName="h-11 text-label"
            />
            <Button
              variant="secondary"
              size="md"
              className="h-11"
              onClick={() => void download()}
              isLoading={isDownloading}
              loadingLabel="Downloading…"
              disabled={!entries.data?.length}
            >
              <DownloadIcon className="size-5" />
              Download CSV
            </Button>
          </div>
        </div>
        {renderBody()}
      </div>
      <EditEntryDrawer entry={editing} onClose={() => setEditing(undefined)} />
    </main>
  );
}
