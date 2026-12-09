import { z } from 'zod';

// Q4 "Do you have high blood pressure?" (references/api-reference.md → `high_blood_pressure`).
// The follow-up's prompts and options come from the question's `fields`.

export const PRESCRIBED = 'yes_prescribed';

const optionSchema = z.object({ value: z.string(), label: z.string() });

const conditionFieldsSchema = z.object({
  medication: z.object({ prompt: z.string(), options: z.array(optionSchema) }).catch({
    prompt: 'Do you take medication for it?',
    options: [
      { value: PRESCRIBED, label: 'Yes, prescribed' },
      { value: 'no', label: 'No' },
      { value: 'not_sure', label: 'Not sure' },
    ],
  }),
  medicationName: z
    .object({ prompt: z.string(), maxLength: z.number() })
    .catch({ prompt: 'Which one? (optional)', maxLength: 200 }),
});

export type ConditionFields = z.infer<typeof conditionFieldsSchema>;

export function readConditionFields(fields: unknown): ConditionFields {
  return conditionFieldsSchema.safeParse(fields).data ?? conditionFieldsSchema.parse({});
}

export type ConditionDraft = {
  answer: 'yes' | 'no' | null;
  medication: string | null;
  medicationName: string;
};

const conditionValueSchema = z.object({
  answer: z.enum(['yes', 'no']),
  medication: z.string().optional(),
  medicationName: z.string().optional(),
});

export function conditionDraftFrom(saved: unknown): ConditionDraft {
  const parsed = conditionValueSchema.safeParse(saved);
  if (!parsed.success) return { answer: null, medication: null, medicationName: '' };
  return {
    answer: parsed.data.answer,
    medication: parsed.data.medication ?? null,
    medicationName: parsed.data.medicationName ?? '',
  };
}

/** The answer to send, or undefined until Yes or No is picked. */
export function conditionAnswerOf(draft: ConditionDraft) {
  if (draft.answer === null) return undefined;
  if (draft.answer === 'no') return { answer: 'no' as const };
  const name = draft.medication === PRESCRIBED ? draft.medicationName.trim() : '';
  return {
    answer: 'yes' as const,
    ...(draft.medication && { medication: draft.medication }),
    ...(name && { medicationName: name }),
  };
}
