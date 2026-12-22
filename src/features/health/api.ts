import { api } from '@/lib/api-client';

import { documentSchema, readingSchema } from './schemas';
import type { ReadingKind } from './readings';

// The signed-in member's own health record (api() sends their token).

export type ReadingBody = {
  kind: ReadingKind;
  value: number;
  value2?: number;
  note?: string;
  measuredAt: string;
  /** The same key twice saves one reading. */
  idempotencyKey: string;
};

/** Log a reading. `400 reading_out_of_range` (with the field) or `measured_in_future`. */
export async function logReading(body: ReadingBody) {
  return readingSchema.parse(await api<unknown>('/health/readings', { method: 'POST', body }));
}

export type UploadInput = { file: File; title: string; takenOn?: string };

/** Upload a lab result (PDF, Word, PNG or JPG, up to 10 MB); the care team is told. */
export async function uploadResult({ file, title, takenOn }: UploadInput) {
  const form = new FormData();
  form.append('file', file);
  form.append('title', title);
  form.append('kind', 'lab_result');
  if (takenOn) form.append('takenOn', takenOn);
  return documentSchema.parse(
    await api<unknown>('/health/documents', { method: 'POST', body: form }),
  );
}

/** One upload, with a short-lived link to open it. */
export async function getDocument(id: string) {
  return documentSchema.parse(await api<unknown>(`/health/documents/${encodeURIComponent(id)}`));
}
