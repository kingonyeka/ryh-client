import { z } from 'zod';

/** How the member felt when they weighed in (WJ·02), as the API names them. */
export const FEELINGS = ['great', 'good', 'okay', 'tired', 'low'] as const;
export type Feeling = (typeof FEELINGS)[number];

/** One weigh-in, with its change against the entry before it (negative = down). */
export const weightEntrySchema = z.object({
  id: z.string(),
  weightKg: z.number(),
  takenAt: z.string(),
  waistCm: z.number().nullable(),
  feeling: z.enum(FEELINGS).nullable().catch(null),
  note: z.string().nullable(),
  changeKg: z.number().nullable(),
  isNewLow: z.boolean(),
  editedAt: z.string().nullable(),
});
export type WeightEntry = z.infer<typeof weightEntrySchema>;

export const MILESTONE_KEYS = ['first_kg', 'five_percent', 'six_week_streak', 'ten_percent'];

const milestoneSchema = z.object({
  /** first_kg, five_percent, six_week_streak or ten_percent */
  key: z.string(),
  title: z.string(),
  achievedAt: z.string().nullable(),
  /** Kilograms still to lose; null for the streak. */
  remainingKg: z.number().nullable(),
  /** The streak only: weeks still to log. */
  remainingWeeks: z.number().nullish(),
});
export type Milestone = z.infer<typeof milestoneSchema>;

/** GET /weight: the journey (WJ·01) and Home's weight card. */
export const weightSummarySchema = z.object({
  /** From the health assessment, else the first entry; null before either. */
  start: z
    .object({
      weightKg: z.number(),
      at: z.string().nullable(),
      /** assessment or entry */
      source: z.string(),
    })
    .nullable(),
  /** Only when the assessment set one. */
  goal: z.object({ weightKg: z.number() }).nullable(),
  latest: weightEntrySchema.nullable(),
  lostKg: z.number().nullable(),
  lostPercent: z.number().nullable(),
  toGoalKg: z.number().nullable(),
  goalPercent: z.number().nullable(),
  /** Whole weeks since the start. */
  weeks: z.number(),
  streakWeeks: z.number(),
  milestones: z.array(milestoneSchema),
  /** The last four, newest first. */
  recent: z.array(weightEntrySchema),
});
export type WeightSummary = z.infer<typeof weightSummarySchema>;

/** GET /weight/entries: newest first. */
export const weightEntriesSchema = z.object({ entries: z.array(weightEntrySchema) });

/** POST /weight/entries, PATCH /weight/entries/:id. */
export const savedEntrySchema = z.object({
  entry: weightEntrySchema,
  lostKg: z.number().nullable(),
  toGoalKg: z.number().nullable(),
  streakWeeks: z.number(),
});
export type SavedEntry = z.infer<typeof savedEntrySchema>;

/** The extra fields of `422 weight_check`. */
export const weightCheckSchema = z.object({ changeKg: z.number(), lastWeightKg: z.number() });
export type WeightCheck = z.infer<typeof weightCheckSchema>;
