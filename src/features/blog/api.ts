import { cache } from 'react';

import { CONTENT_REVALIDATE_SECONDS } from '@/features/platform';
import { api, ApiError } from '@/lib/api-client';

import { postListSchema, postSchema } from './schemas';

/** Posts on a page of the index: the API's default, and a grid of 3 × 4. */
export const POSTS_PER_PAGE = 12;
/** A sleeping service would hold the page up; past this the page shows its error state. */
const READ_TIMEOUT_MS = 8_000;
const NOT_FOUND = 404;

export type PostFilters = {
  category?: string | undefined;
  tag?: string | undefined;
  q?: string | undefined;
  /** 1-based. */
  page?: number | undefined;
};

/** Read on the server while the page is built, kept as long as the rest of the marketing pages. */
const READ_OPTIONS = {
  auth: false,
  next: { revalidate: CONTENT_REVALIDATE_SECONDS },
} as const;

/** GET /v1/blog/posts: one page of the index. */
export const getPosts = cache(async ({ category, tag, q, page = 1 }: PostFilters = {}) => {
  const query = new URLSearchParams();
  if (category) query.set('category', category);
  if (tag) query.set('tag', tag);
  if (q) query.set('q', q);
  query.set('limit', String(POSTS_PER_PAGE));
  query.set('offset', String((page - 1) * POSTS_PER_PAGE));
  const data = await api<unknown>(`/blog/posts?${query}`, {
    ...READ_OPTIONS,
    signal: AbortSignal.timeout(READ_TIMEOUT_MS),
  });
  return postListSchema.parse(data);
});

/** GET /v1/blog/posts/:slug, or null when there's no such published post. */
export const getPost = cache(async (slug: string) => {
  try {
    const data = await api<unknown>(`/blog/posts/${encodeURIComponent(slug)}`, {
      ...READ_OPTIONS,
      signal: AbortSignal.timeout(READ_TIMEOUT_MS),
    });
    return postSchema.parse(data);
  } catch (error) {
    if (error instanceof ApiError && error.status === NOT_FOUND) return null;
    throw error;
  }
});

/** POST /v1/blog/posts/:slug/stats: a page view, or a chat started with Chelsea from the post. */
export function sendPostStat(slug: string, what: 'view' | 'chat') {
  return api<void>(`/blog/posts/${encodeURIComponent(slug)}/stats`, {
    method: 'POST',
    auth: false,
    body: { what },
  });
}

/** POST /v1/blog/posts/:slug/feedback: "Was this helpful?". */
export function sendFeedback(slug: string, helpful: boolean) {
  return api<void>(`/blog/posts/${encodeURIComponent(slug)}/feedback`, {
    method: 'POST',
    auth: false,
    body: { helpful },
  });
}
