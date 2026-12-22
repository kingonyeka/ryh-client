import { z } from 'zod';

// The member's health record: readings they log and results they upload
// (references/api-reference.md § Health record; shapes from the backend's health.service.ts).

/** POST /health/readings */
export const readingSchema = z.object({
  id: z.string(),
  kind: z.string(),
  label: z.string(),
  unit: z.string(),
  value: z.number(),
  /** Blood pressure: the diastolic number. */
  value2: z.number().nullable(),
  note: z.string().nullable(),
  measuredAt: z.string(),
});

/** POST /health/documents, and GET /health/documents/:id (which adds `link`). */
export const documentSchema = z.object({
  id: z.string(),
  title: z.string(),
  kind: z.string(),
  takenOn: z.string().nullable(),
  file: z.object({ name: z.string(), type: z.string(), size: z.number() }),
  createdAt: z.string(),
  /** A short-lived link to the file (GET only). */
  link: z.string().optional(),
});

export type Reading = z.infer<typeof readingSchema>;
export type HealthDocument = z.infer<typeof documentSchema>;
