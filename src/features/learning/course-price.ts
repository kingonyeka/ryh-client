import { formatPrice, priceOf, type Product } from '@/features/checkout';

import type { CourseCard } from './schemas';

type Sold = Pick<CourseCard, 'slug' | 'tier' | 'purchase'>;

/** The commerce product that sells a course (`kind: course`, `refId` = the course's slug). */
export function courseProduct(products: readonly Product[] | undefined, course: Sold) {
  const refId = course.purchase?.refId ?? course.slug;
  return products?.find((product) => product.kind === 'course' && product.refId === refId);
}

/**
 * "$297", in the visitor's currency when the course is sold in it. Undefined for free courses, and
 * for courses commerce doesn't sell yet (no price is better than a wrong one).
 */
export function coursePrice(
  products: readonly Product[] | undefined,
  course: Sold,
  currency: string,
) {
  if (course.tier === 'free') return undefined;
  const product = courseProduct(products, course);
  const price = product && priceOf([product], product.slug, currency);
  return price ? formatPrice(price.unitAmount, price.currency) : undefined;
}
