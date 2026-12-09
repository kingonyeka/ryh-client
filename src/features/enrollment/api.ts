import { z } from 'zod';

import { api } from '@/lib/api-client';

// The 12-week program (references/api-reference.md → The 12-week program). Public.

const cohortSchema = z.object({
  /** The first class's date (YYYY-MM-DD). */
  startsOn: z.string(),
  capacity: z.number(),
  placesLeft: z.number(),
});

const programSchema = z.object({
  program: z.object({ title: z.string(), maxPeople: z.number() }),
  /** The next cohort with places, or null when none is open. */
  nextCohort: cohortSchema.nullable().optional(),
});

export type Program = z.infer<typeof programSchema>['program'] & {
  nextCohort: z.infer<typeof cohortSchema> | null;
};

/** The program's details; only what the pages use so far is read. */
export async function getProgram(): Promise<Program> {
  const { program, nextCohort } = programSchema.parse(await api<unknown>('/coaching/program'));
  return { ...program, nextCohort: nextCohort ?? null };
}
