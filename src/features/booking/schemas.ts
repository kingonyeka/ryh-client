import { z } from 'zod';

// Booking a consultation (references/api-reference.md → Booking a consultation).

export const VISIT_TYPES = ['fit', 'strategy'] as const;
export type VisitType = (typeof VISIT_TYPES)[number];

export const consultationTypeSchema = z.object({
  key: z.string(),
  name: z.string(),
  shortName: z.string(),
  minutes: z.number(),
  productSlug: z.string(),
  description: z.string().nullish(),
});

export const consultationTypesSchema = z.object({ types: z.array(consultationTypeSchema) });

export type ConsultationType = z.infer<typeof consultationTypeSchema>;
