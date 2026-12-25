import { z } from 'zod';

// The public blog (references/api-reference.md → Blog, Blog v2), checked against ryh-api's
// BlogService.publicSummary / publicList / publicPost.

const optionalText = z.string().nullish();

/** An author profile (Blog v2). `displayName` is "Ama Mensah, RD". */
const authorSchema = z.object({
  slug: z.string(),
  name: z.string(),
  displayName: z.string(),
  title: optionalText,
  avatarUrl: optionalText,
});

/** One post in a list: a card, the top band, "More on …". */
export const postSummarySchema = z.object({
  slug: z.string(),
  title: z.string(),
  subtitle: optionalText,
  category: z.string(),
  tags: z.array(z.string()).catch([]),
  /** The author's display name, or the post's own byline ("Reclaim team"). */
  authorName: optionalText,
  author: authorSchema.nullish(),
  coverImageUrl: optionalText,
  publishedAt: z.string(),
  reviewedAt: optionalText,
  readMinutes: z.number().int().positive().catch(1),
});

/** GET /v1/blog/posts: one page of posts, and what the whole blog has. */
export const postListSchema = z.object({
  total: z.number().int().nonnegative(),
  /** Published posts per category, most first, whatever the filter. */
  categoryCounts: z.array(z.object({ name: z.string(), count: z.number().int() })).catch([]),
  featured: postSummarySchema.nullish(),
  /** "Start here": ranked by the team. */
  startHere: z.array(postSummarySchema).catch([]),
  posts: z.array(postSummarySchema),
});

/** GET /v1/blog/posts/:slug: the article. */
export const postSchema = postSummarySchema.extend({
  author: authorSchema.extend({ bio: optionalText }).nullish(),
  body: z.string(),
  seo: z.object({ title: z.string(), description: optionalText }),
  /** The "Ask Chelsea" box: placed where the body says [[ask-chelsea]]. */
  askChelsea: z.object({ prompt: optionalText, questions: z.array(z.string()) }).nullish(),
  relatedCourseSlug: optionalText,
  related: z.array(postSummarySchema).catch([]),
});

/**
 * GET /v1/blog/ads: paid spots (Blog adverts), checked against ryh-api's AdsService.publicAd.
 * `sponsored` is always true, so it isn't read.
 */
const adSchema = z.object({
  id: z.string(),
  placement: z.string(),
  imageUrl: optionalText,
  imageAlt: optionalText,
  headline: optionalText,
  linkUrl: z.string(),
});

export const adListSchema = z.object({
  ads: z.array(adSchema).catch([]),
});

/** GET /v1/courses/:slug (video service), the fields the "Related course" card shows. */
export const relatedCourseSchema = z.object({
  slug: z.string(),
  title: z.string(),
  tier: z.string(),
  thumbnailUrl: optionalText,
  lessons: z.number().int().nonnegative(),
  minutes: z.number().int().nonnegative(),
  purchase: z.object({ kind: z.string(), refId: z.string() }).nullish(),
  includes: z.object({ certificate: z.boolean().optional() }).nullish(),
});

/** POST /v1/newsletter/confirm · /unsubscribe. */
export const newsletterAnswerSchema = z.object({
  status: z.enum(['subscribed', 'unsubscribed']),
  email: z.string(),
});

export type Ad = z.infer<typeof adSchema>;
export type RelatedCourse = z.infer<typeof relatedCourseSchema>;
export type NewsletterAnswer = z.infer<typeof newsletterAnswerSchema>;
export type PostSummary = z.infer<typeof postSummarySchema>;
export type PostList = z.infer<typeof postListSchema>;
export type Post = z.infer<typeof postSchema>;
export type PostAuthor = NonNullable<Post['author']>;
