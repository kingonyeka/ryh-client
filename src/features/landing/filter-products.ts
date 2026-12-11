import type { Product, ProductCategoryId } from './types';

export type CategoryFilter = ProductCategoryId | 'all';

/** Products in the category whose name contains every word typed, ignoring case. */
export function filterProducts(
  products: readonly Product[],
  { category, query }: { category: CategoryFilter; query: string },
) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return products.filter(
    (product) =>
      (category === 'all' || product.categories.includes(category)) &&
      words.every((word) => product.name.toLowerCase().includes(word)),
  );
}

/** How many products each category holds (a product counts in each of its own), plus 'all'. */
export function countByCategory(products: readonly Product[]) {
  const counts: Partial<Record<CategoryFilter, number>> = { all: products.length };
  for (const { categories } of products) {
    for (const category of categories) counts[category] = (counts[category] ?? 0) + 1;
  }
  return counts;
}

/** The items on a 1-based page, and how many pages there are (at least 1). */
export function paginate<T>(items: readonly T[], page: number, perPage: number) {
  const pageCount = Math.max(1, Math.ceil(items.length / perPage));
  const current = Math.min(Math.max(1, page), pageCount);
  return {
    items: items.slice((current - 1) * perPage, current * perPage),
    page: current,
    pageCount,
  };
}
