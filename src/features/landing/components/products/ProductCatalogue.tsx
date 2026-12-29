'use client';

import { useMemo, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { ChipButton } from '@/components/ui/ChipButton';
import { Pagination } from '@/components/ui/Pagination';
import { SearchField } from '@/components/ui/SearchField';

import {
  PRODUCT_CATEGORIES,
  PRODUCTS,
  PRODUCTS_HERO,
  PRODUCTS_PER_PAGE,
} from '../../content/products';
import {
  countByCategory,
  filterProducts,
  paginate,
  type CategoryFilter,
} from '../../filter-products';

import type { Product } from '../../types';

import { ProductCard } from './ProductCard';

const CHIPS = [{ id: 'all', label: PRODUCTS_HERO.all }, ...PRODUCT_CATEGORIES] as const;

/** Frame 06's catalogue: category chips and a search narrowing the product grid. */
export function ProductCatalogue({ products = PRODUCTS }: { products?: readonly Product[] }) {
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const counts = useMemo(() => countByCategory(products), [products]);
  const matches = filterProducts(products, { category, query });
  const shown = paginate(matches, page, PRODUCTS_PER_PAGE);

  function chooseCategory(next: CategoryFilter) {
    setCategory(next);
    setPage(1);
  }

  function search(next: string) {
    setQuery(next);
    setPage(1);
  }

  function clear() {
    setCategory('all');
    search('');
  }

  return (
    <div className="mt-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div
          role="group"
          aria-label={PRODUCTS_HERO.categoriesLabel}
          className="-mx-6 scrollbar-none flex gap-2 overflow-x-auto px-6 py-1 md:mx-0 md:flex-wrap md:px-0"
        >
          {CHIPS.map((chip) => (
            <ChipButton
              key={chip.id}
              isSelected={category === chip.id}
              onClick={() => chooseCategory(chip.id)}
            >
              {chip.label} {counts[chip.id] ?? 0}
            </ChipButton>
          ))}
        </div>
        <SearchField
          label={PRODUCTS_HERO.searchLabel}
          placeholder={PRODUCTS_HERO.searchPlaceholder}
          value={query}
          onChange={(event) => search(event.target.value)}
          className="w-full shrink-0 xl:w-50"
          inputClassName="h-12 pr-2 pl-12 text-body-sm"
        />
      </div>

      {shown.items.length > 0 ? (
        <ul className="mt-7 grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {shown.items.map((product) => (
            <li key={product.id} data-reveal>
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-6 rounded-xl border border-border bg-background p-8 text-center">
          <p role="status" className="text-body-md text-action-text">
            {PRODUCTS_HERO.noMatch}
            {query.trim() ? <> &ldquo;{query.trim()}&rdquo;</> : null}.
          </p>
          <Button variant="tertiary" size="sm" className="mt-3" onClick={clear}>
            {PRODUCTS_HERO.clear}
          </Button>
        </div>
      )}

      <Pagination
        page={shown.page}
        pageCount={shown.pageCount}
        onPageChange={setPage}
        label="Product pages"
        className="mt-14"
      />
    </div>
  );
}
