import { z } from 'zod';

// Shapes from references/api-reference.md → Health assessment. Checked on arrival because the
// screens are drawn straight from them.

const optionSchema = z.object({
  value: z.string(),
  label: z.string(),
  description: z.string().nullish(),
});

export const questionSchema = z.object({
  key: z.string(),
  section: z.string(),
  position: z.number(),
  type: z.string(),
  prompt: z.string(),
  help: z.string().nullish(),
  options: z.array(optionSchema).nullish(),
  allowPreferNotToSay: z.boolean().optional(),
  /** Extra inputs and their rules (body limits, the blood pressure follow-up). */
  fields: z.unknown().optional(),
});

export const questionListSchema = z.object({
  sections: z.array(z.object({ key: z.string(), title: z.string() })),
  questions: z.array(questionSchema),
  total: z.number(),
  estimatedSeconds: z.number(),
});

const progressSchema = z.object({
  answered: z.number(),
  skipped: z.number(),
  total: z.number(),
  nextQuestion: z.string().nullable(),
});

const answerSchema = z.object({
  questionKey: z.string(),
  value: z.unknown(),
  skipped: z.boolean(),
});

export const assessmentSchema = z.object({
  id: z.string(),
  status: z.string(),
  progress: progressSchema,
  answers: z.array(answerSchema),
  /** Worked out by the API from the answers (BMI and age from the body answer). */
  derived: z
    .object({ bmi: z.number().optional(), age: z.number().optional() })
    .partial()
    .optional(),
});

export const startedAssessmentSchema = z.object({
  assessment: assessmentSchema,
  /** Guests only: sent back as X-Assessment-Token. */
  guestToken: z.string().optional(),
});

export const savedAnswerSchema = answerSchema.extend({ progress: progressSchema });

const levelKeySchema = z.enum(['low', 'mild', 'moderate', 'high']);

/** A product the profile recommends (slug = commerce product slug). */
const offerSchema = z.object({
  slug: z.string(),
  kind: z.string(),
  title: z.string(),
  blurb: z.string(),
});

/** GET /assessments/:id/profile (and the submit's answer). */
export const profileSchema = z.object({
  stage: z.enum(['preliminary', 'complete']),
  answered: z.number(),
  total: z.number(),
  score: z.number(),
  maxScore: z.number(),
  level: z.object({
    key: levelKeySchema,
    label: z.string(),
    title: z.string(),
    summary: z.string(),
    min: z.number(),
    max: z.number(),
  }),
  scale: z.array(
    z.object({ key: levelKeySchema, label: z.string(), min: z.number(), max: z.number() }),
  ),
  drivers: z.array(
    z.object({
      key: z.string(),
      label: z.string(),
      description: z.string(),
      /** Null until the questions that feed it are answered (most are asked on the call). */
      score: z.number().nullable(),
      level: z.string().nullable(),
    }),
  ),
  primaryGoal: z.object({ key: z.string(), label: z.string() }).nullable(),
  readiness: z.object({ score: z.number(), label: z.string() }).nullable(),
  banners: z.array(z.object({ key: z.string(), title: z.string(), text: z.string() })),
  standsOut: z.object({ headline: z.string(), drivers: z.array(z.string()) }),
  recommendation: z.object({
    primary: offerSchema.extend({ reasons: z.array(z.string()) }),
    alternatives: z.array(offerSchema),
  }),
  /** From the body answer, plus the goal weight once it's been asked on the call. */
  measurements: z
    .object({
      heightCm: z.number(),
      weightKg: z.number(),
      bmi: z.number(),
      age: z.number(),
      goalWeightKg: z.number(),
    })
    .partial()
    .optional(),
  /** "What you told us": a line per answer, by section. */
  summary: z.array(z.object({ title: z.string(), lines: z.array(z.string()) })).optional(),
});

/** GET /assessments/latest: the member's newest submitted assessment and its profile. */
export const latestAssessmentSchema = z.object({
  assessment: z.object({
    id: z.string(),
    /** "RYH-A-1BEE56" */
    reference: z.string().nullish(),
    submittedAt: z.string().nullish(),
    /** Includes the ones Dr. Dieter recorded on the call. */
    answers: z.array(answerSchema).optional(),
  }),
  profile: profileSchema,
});

/** Q1 values; each has its own icon tile. */
export const MAIN_GOALS = [
  'lose_weight',
  'health_markers',
  'more_energy',
  'understand_metabolism',
] as const;

export const mainGoalSchema = z.enum(MAIN_GOALS);
export const multiChoiceSchema = z.array(z.string());

export type QuestionOption = z.infer<typeof optionSchema>;
export type Question = z.infer<typeof questionSchema>;
export type QuestionList = z.infer<typeof questionListSchema>;
export type Assessment = z.infer<typeof assessmentSchema>;
export type AssessmentAnswer = z.infer<typeof answerSchema>;
export type StartedAssessment = z.infer<typeof startedAssessmentSchema>;
export type SavedAnswer = z.infer<typeof savedAnswerSchema>;
export type MainGoal = z.infer<typeof mainGoalSchema>;
export type Profile = z.infer<typeof profileSchema>;
export type LatestAssessment = z.infer<typeof latestAssessmentSchema>;
export type LevelKey = z.infer<typeof levelKeySchema>;
export type Offer = z.infer<typeof offerSchema>;
