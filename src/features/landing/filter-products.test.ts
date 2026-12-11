import { PRODUCTS, unicityProductUrl } from './content/products';
import { countByCategory, filterProducts, paginate } from './filter-products';

const names = (category: Parameters<typeof filterProducts>[1]['category'], query = '') =>
  filterProducts(PRODUCTS, { category, query }).map((product) => product.name);

describe('filterProducts', () => {
  it('keeps everything for All and an empty search', () => {
    expect(names('all')).toHaveLength(34);
    expect(names('all', '   ')).toHaveLength(34);
  });

  it('narrows to a category, including products in several', () => {
    expect(names('take-control')).toEqual(['StrongHold']);
    expect(names('new')).toEqual(['Everyday Protein']);
    expect(names('health-and-fitness')).toContain('StrongHold');
  });

  it('matches every word of the search in the name, ignoring case', () => {
    expect(names('all', 'great balance')).toEqual([
      'Feel Great Balance+',
      'Feel Great Balance+ 10 Pack',
    ]);
    expect(names('all', 'GREAT 10')).toEqual(['Feel Great 10 Pack', 'Feel Great Balance+ 10 Pack']);
    expect(names('accessories', 'protein')).toEqual([]);
  });
});

describe('countByCategory', () => {
  it('counts a product in each of its categories', () => {
    expect(countByCategory(PRODUCTS)).toEqual({
      all: 34,
      'best-sellers': 10,
      new: 1,
      'feel-great': 11,
      'health-and-fitness': 13,
      'take-control': 1,
      packs: 4,
      accessories: 6,
    });
  });
});

describe('paginate', () => {
  const items = Array.from({ length: 5 }, (_, index) => index + 1);

  it('returns one page when everything fits', () => {
    expect(paginate(items, 1, 16)).toEqual({ items, page: 1, pageCount: 1 });
    expect(paginate([], 1, 16)).toEqual({ items: [], page: 1, pageCount: 1 });
  });

  it('slices the requested page and keeps the page in range', () => {
    expect(paginate(items, 2, 2)).toEqual({ items: [3, 4], page: 2, pageCount: 3 });
    expect(paginate(items, 9, 2)).toEqual({ items: [5], page: 3, pageCount: 3 });
    expect(paginate(items, 0, 2)).toEqual({ items: [1, 2], page: 1, pageCount: 3 });
  });
});

describe('unicityProductUrl', () => {
  it('links to a product on the US store through Dr. Dieter’s referral', () => {
    expect(unicityProductUrl('stronghold')).toBe(
      'https://shop.unicity.com/usa/en/product/stronghold?referralCode=260122501',
    );
    expect(unicityProductUrl('feel-great', '37662')).toBe(
      'https://shop.unicity.com/usa/en/product/feel-great?sku=37662&referralCode=260122501',
    );
  });
});
