import { cache } from 'react';
import type { z } from 'zod';

import { api } from '@/lib/api-client';

import { faqCategoriesSchema, practiceSchema, sitePageSchema, testimonialsSchema } from './schemas';

// Site content from the admin app (GET /platform/…), read on the server while a page is built,
// so pages stay static and fast. Marketing pages are rebuilt at most every 5 minutes
// (`revalidate` in the (marketing) layout), so a change in the admin app shows within that.

/** Must match `revalidate` in src/app/(marketing)/layout.tsx. */
export const CONTENT_REVALIDATE_SECONDS = 300;
/** A sleeping service would hold the page up; past this, the page uses our own copy. */
const CONTENT_TIMEOUT_MS = 5_000;

/**
 * Public content, or null when it can't be had (offline, timed out, an answer we can't read).
 * Null means "use our own copy": the site never breaks or waits because of the content service.
 */
async function readContent<T>(path: string, schema: z.ZodType<T>): Promise<T | null> {
  try {
    const data = await api<unknown>(path, {
      auth: false,
      next: { revalidate: CONTENT_REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(CONTENT_TIMEOUT_MS),
    });
    return schema.parse(data);
  } catch {
    return null;
  }
}

// `cache` asks once per page build, even when the page and its metadata both need it.

/** The practice's contact details and social profiles. */
export const getPractice = cache(() => readContent('/platform/practice', practiceSchema));

/** Published FAQs by category. */
export const getFaqCategories = cache(async () => {
  const data = await readContent('/platform/faqs', faqCategoriesSchema);
  return data?.categories ?? null;
});

/** Published testimonials, in the admin app's order. */
export const getTestimonials = cache(async () => {
  const data = await readContent('/platform/testimonials', testimonialsSchema);
  return data?.testimonials ?? null;
});

/** A published page (terms, privacy…); null when it isn't published (404 page_not_found). */
export const getSitePage = cache((slug: string) =>
  readContent(`/platform/pages/${encodeURIComponent(slug)}`, sitePageSchema),
);
