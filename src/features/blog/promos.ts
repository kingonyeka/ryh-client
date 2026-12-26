import { adHref } from './ad-media';

import type { Ad, RelatedCourse } from './schemas';

export type CourseWithPrice = RelatedCourse & { price: string | undefined };

/** BL4·02/03's side card: what fills it. */
export type SidePromo =
  { kind: 'course'; course: CourseWithPrice } | { kind: 'ad'; ad: Ad } | { kind: 'program' };

/** The promo in the article's text (BL4·02's "The Complete Metabolic Course"). */
export type InlinePromo = { kind: 'ad'; ad: Ad } | { kind: 'course' } | null;

/** Our own course promoted in the text when no partner booked the spot. */
export const PROMOTED_COURSE_SLUG = 'complete-metabolic-reset-course';

/** Only ads that can be shown: a headline to read and a web page to open. */
export const showableAds = (ads: readonly Ad[]) =>
  ads.filter((ad) => Boolean(ad.headline?.trim()) && adHref(ad.linkUrl) !== null);

type ArticlePromoInput = {
  course: CourseWithPrice | null;
  sidebarAds: readonly Ad[];
  inArticleAds: readonly Ad[];
};

/**
 * The article's promos (user, 2026-12-25). The side card: the post's related course, else a
 * partner's sidebar ad, else the 12-week program. In the text: a partner's ad, else our
 * Complete Metabolic Course, unless the side card already shows it.
 */
export function pickArticlePromos({ course, sidebarAds, inArticleAds }: ArticlePromoInput) {
  const [sidebarAd] = showableAds(sidebarAds);
  const [inArticleAd] = showableAds(inArticleAds);

  const side: SidePromo = course
    ? { kind: 'course', course }
    : sidebarAd
      ? { kind: 'ad', ad: sidebarAd }
      : { kind: 'program' };

  const isCourseOnSide = course?.slug === PROMOTED_COURSE_SLUG;
  const inline: InlinePromo = inArticleAd
    ? { kind: 'ad', ad: inArticleAd }
    : isCourseOnSide
      ? null
      : { kind: 'course' };

  return { side, inline };
}
