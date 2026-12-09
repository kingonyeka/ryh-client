import { z } from 'zod';

import { api } from '@/lib/api-client';

// The 12-week program (references/api-reference.md → The 12-week program). Public.

const programSchema = z.object({
  program: z.object({ title: z.string(), maxPeople: z.number() }),
});

export type Program = z.infer<typeof programSchema>['program'];

/** The program's details; only what the pages use so far is read. */
export async function getProgram() {
  return programSchema.parse(await api<unknown>('/coaching/program')).program;
}
