import { api, apiBlob } from '@/lib/api-client';

import {
  savedEntrySchema,
  weightEntriesSchema,
  weightSummarySchema,
  type Feeling,
} from './schemas';

// The signed-in member's weigh-ins (api() sends their token). Weights are kg; the app converts.

const ENTRIES_PATH = '/weight/entries';
const entryPath = (id: string) => `${ENTRIES_PATH}/${encodeURIComponent(id)}`;

/** A date range for the entries and the CSV; open-ended when a side is missing. */
export type EntryRange = { from?: string; to?: string };

function rangeQuery({ from, to }: EntryRange) {
  const params = new URLSearchParams();
  if (from) params.set('from', from);
  if (to) params.set('to', to);
  const query = params.toString();
  return query ? `?${query}` : '';
}

export async function getWeight() {
  return weightSummarySchema.parse(await api<unknown>('/weight'));
}

export async function getWeightEntries(range: EntryRange = {}) {
  const { entries } = weightEntriesSchema.parse(
    await api<unknown>(`${ENTRIES_PATH}${rangeQuery(range)}`),
  );
  return entries;
}

/** "Download CSV" (WJ·05); a file, so it goes through apiBlob with the member's token. */
export function downloadWeightCsv(range: EntryRange = {}) {
  return apiBlob(`${ENTRIES_PATH}.csv${rangeQuery(range)}`);
}

export type EntryBody = {
  weightKg: number;
  takenAt: string;
  waistCm?: number;
  feeling?: Feeling;
  note?: string;
};

/**
 * Log a weigh-in. A change over 3 kg since the last entry answers `422 weight_check` unless
 * `confirmed`; the same key twice saves one entry.
 */
export async function logWeight(body: EntryBody & { confirmed?: boolean }, idempotencyKey: string) {
  return savedEntrySchema.parse(
    await api<unknown>(ENTRIES_PATH, { method: 'POST', body, idempotencyKey }),
  );
}

/** Empty fields go as null: "remove it". */
export type EntryPatch = {
  weightKg: number;
  takenAt: string;
  waistCm: number | null;
  feeling: Feeling | null;
  note: string | null;
};

export async function editWeightEntry(id: string, body: EntryPatch) {
  return savedEntrySchema.parse(await api<unknown>(entryPath(id), { method: 'PATCH', body }));
}

export async function deleteWeightEntry(id: string) {
  await api<unknown>(entryPath(id), { method: 'DELETE' });
}
