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

export type PostSummary = z.infer<typeof postSummarySchema>;
export type PostList = z.infer<typeof postListSchema>;
export type Post = z.infer<typeof postSchema>;
export type PostAuthor = NonNullable<Post['author']>;
