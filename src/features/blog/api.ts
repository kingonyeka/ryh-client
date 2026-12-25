import { cache } from 'react';

import { CHECKOUT_CURRENCY, productListSchema } from '@/features/checkout';
import { coursePrice } from '@/features/learning';
import { CONTENT_REVALIDATE_SECONDS } from '@/features/platform';
import { api, ApiError } from '@/lib/api-client';

import {
  adListSchema,
  newsletterAnswerSchema,
  postListSchema,
  postSchema,
  relatedCourseSchema,
} from './schemas';

/** Posts on a page of the index: the API's default, and a grid of 3 × 4. */
export const POSTS_PER_PAGE = 12;
/** A sleeping service would hold the page up; past this the page shows its error state. */
const READ_TIMEOUT_MS = 8_000;
/** Adverts and the related course are extras: they get less time than the post itself. */
const SIDE_READ_TIMEOUT_MS = 4_000;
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

/** Where an advert shows (Blog adverts). The newsletter's own spot is filled by the API. */
export type AdPlacement = 'blog_top' | 'blog_sidebar' | 'in_article';

/**
 * GET /v1/blog/ads: the live ads for a spot, for a topic when there is one. An advert never holds
 * the page up or breaks it: if the read fails the spot is filled by our own promo, or closes.
 */
export const getAds = cache(async (placement: AdPlacement, category?: string) => {
  const query = new URLSearchParams({ placement });
  if (category) query.set('category', category);
  try {
    const data = await api<unknown>(`/blog/ads?${query}`, {
      ...READ_OPTIONS,
      signal: AbortSignal.timeout(SIDE_READ_TIMEOUT_MS),
    });
    return adListSchema.parse(data).ads;
  } catch {
    return [];
  }
});

/**
 * The post's "Related course" (GET /v1/courses/:slug) with its price from commerce. Null when the
 * post has none, or it can't be read: the side card then falls back to an advert.
 */
export const getRelatedCourse = cache(async (slug: string | null | undefined) => {
  if (!slug) return null;
  const options = { ...READ_OPTIONS, signal: AbortSignal.timeout(SIDE_READ_TIMEOUT_MS) };
  try {
    const [course, products] = await Promise.all([
      api<unknown>(`/courses/${encodeURIComponent(slug)}`, options).then((data) =>
        relatedCourseSchema.parse(data),
      ),
      // No price is better than no card: a course still shows when commerce can't be read.
      api<unknown>('/products', options)
        .then((data) => productListSchema.parse(data).products)
        .catch(() => undefined),
    ]);
    return { ...course, price: coursePrice(products, course, CHECKOUT_CURRENCY) };
  } catch {
    return null;
  }
});

/** POST /v1/blog/ads/:id/impression: an ad was seen. Counting never bothers the reader. */
export function sendAdImpression(id: string) {
  return api<void>(`/blog/ads/${encodeURIComponent(id)}/impression`, {
    method: 'POST',
    auth: false,
  }).catch(() => undefined);
}

/**
 * POST /v1/blog/ads/:id/click. `keepalive`, as the link opens at once (in a new tab) and the
 * count mustn't hold it up; the `{ url }` answered is the link the card already has.
 */
export function sendAdClick(id: string) {
  return api<void>(`/blog/ads/${encodeURIComponent(id)}/click`, {
    method: 'POST',
    auth: false,
    keepalive: true,
  }).catch(() => undefined);
}

/** Where a newsletter sign-up came from, for the team's numbers. */
const NEWSLETTER_SOURCE = 'blog';

/**
 * POST /v1/newsletter/subscribe: emails a confirm link. The answer is the same whether or not the
 * address is already on the list.
 */
export function subscribeNewsletter(email: string) {
  return api<void>('/newsletter/subscribe', {
    method: 'POST',
    auth: false,
    body: { email, source: NEWSLETTER_SOURCE },
  });
}

/** POST /v1/newsletter/confirm or /unsubscribe, with the token from the email's link. */
export async function answerNewsletterLink(action: 'confirm' | 'unsubscribe', token: string) {
  const data = await api<unknown>(`/newsletter/${action}`, {
    method: 'POST',
    auth: false,
    body: { token },
  });
  return newsletterAnswerSchema.parse(data);
}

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
