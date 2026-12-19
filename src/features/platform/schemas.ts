import { z } from 'zod';

/** Most serious first: the order the API sends them, and the order they're shown. */
export const ANNOUNCEMENT_LEVELS = ['critical', 'warning', 'info'] as const;

const announcementSchema = z.object({
  id: z.string(),
  title: z.string(),
  message: z.string().nullish(),
  // A level the app doesn't know yet is shown as plain information.
  level: z.enum(ANNOUNCEMENT_LEVELS).catch('info'),
  linkLabel: z.string().nullish(),
  linkUrl: z.string().nullish(),
  dismissible: z.boolean().catch(true),
  startsAt: z.string().nullish(),
  endsAt: z.string().nullish(),
});

const maintenanceSchema = z.object({
  enabled: z.boolean(),
  message: z.string().nullish(),
  endsAt: z.string().nullish(),
});

/**
 * GET /platform/status: loaded once per visit. A part the app can't read falls back to "nothing
 * to show", so a change on the API never takes the site down.
 */
export const platformStatusSchema = z.object({
  maintenance: maintenanceSchema.catch({ enabled: false, message: null, endsAt: null }),
  announcements: z.array(announcementSchema).catch([]),
  flags: z.record(z.string(), z.boolean()).catch({}),
});

const optionalText = z.string().nullish();

/** GET /platform/practice: who we are and how to reach us. Everything but the name may be empty. */
export const practiceSchema = z.object({
  name: z.string(),
  email: optionalText,
  phone: optionalText,
  website: optionalText,
  address: z
    .object({
      line1: optionalText,
      line2: optionalText,
      city: optionalText,
      state: optionalText,
      postcode: optionalText,
      country: optionalText,
    })
    .nullish(),
  timeZone: optionalText,
  social: z.record(z.string(), z.string().nullable()).nullish(),
  logoUrl: optionalText,
});

/** GET /platform/faqs: published questions by category, answers in Markdown. */
export const faqCategoriesSchema = z.object({
  categories: z.array(
    z.object({
      name: optionalText,
      faqs: z.array(z.object({ id: z.string(), question: z.string(), answer: z.string() })),
    }),
  ),
});

/** GET /platform/testimonials: published quotes, with the member's consent. */
export const testimonialsSchema = z.object({
  testimonials: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      detail: optionalText,
      quote: z.string(),
      rating: z.number().int().min(1).max(5).nullish(),
    }),
  ),
});

/** GET /platform/pages/:slug: a published page (terms, privacy…), its body in Markdown. */
export const sitePageSchema = z.object({
  slug: z.string(),
  title: z.string(),
  body: z.string(),
  version: z.number().nullish(),
  updatedAt: optionalText,
});

export type Announcement = z.infer<typeof announcementSchema>;
export type AnnouncementLevel = Announcement['level'];
export type PlatformStatus = z.infer<typeof platformStatusSchema>;
export type Practice = z.infer<typeof practiceSchema>;
export type FaqCategory = z.infer<typeof faqCategoriesSchema>['categories'][number];
export type Testimonial = z.infer<typeof testimonialsSchema>['testimonials'][number];
export type SitePage = z.infer<typeof sitePageSchema>;
