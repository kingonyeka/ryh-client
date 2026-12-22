import type { SelectOption } from '@/components/ui/SelectField';

import type { EntryRange } from './api';
import { dateKey } from './entry-time';
import type { WeightEntry } from './schemas';

/** WJ·05's "Last 3 months" filter. */
export const RANGES = [
  { value: '1', label: 'Last month' },
  { value: '3', label: 'Last 3 months' },
  { value: '6', label: 'Last 6 months' },
  { value: '12', label: 'Last year' },
  { value: 'all', label: 'All time' },
] as const satisfies readonly SelectOption[];

export type RangeValue = (typeof RANGES)[number]['value'];
export const DEFAULT_RANGE: RangeValue = '3';
export const ALL_TIME: RangeValue = 'all';

export function isRange(value: string): value is RangeValue {
  return RANGES.some((range) => range.value === value);
}

/** From the start of that day N months ago (a whole day, so the query stays the same all day). */
export function rangeFor(value: RangeValue, now: Date): EntryRange {
  if (value === ALL_TIME) return {};
  const months = Number(value);
  return { from: dateKey(new Date(now.getFullYear(), now.getMonth() - months, now.getDate())) };
}

/** "10 entries since Thu 26 Nov · 7.1 kg down": entries newest first. */
export function rangeTotals(entries: readonly WeightEntry[]) {
  const newest = entries[0];
  const oldest = entries.at(-1);
  return {
    count: entries.length,
    since: oldest?.takenAt,
    changeKg: newest && oldest ? newest.weightKg - oldest.weightKg : 0,
  };
}
