import { PRODUCTS, unicityProductUrl } from './content/products';
import { countByCategory, filterProducts, paginate } from './filter-products';

const names = (category: Parameters<typeof filterProducts>[1]['category'], query = '') =>
  filterProducts(PRODUCTS, { category, query }).map((product) => product.name);

describe('filterProducts', () => {
  it('keeps everything for All and an empty search', () => {
    expect(names('all')).toHaveLength(14);
    expect(names('all', '   ')).toHaveLength(14);
  });

  it('narrows to a category', () => {
    expect(names('joints')).toEqual(['Bone Complex', 'Joint Mobility']);
  });

  it('matches every word of the search in the name, ignoring case', () => {
    expect(names('all', 'feel great')).toEqual(['Feel Great Balance+', 'Feel Great']);
    expect(names('all', 'GREAT balance')).toEqual(['Feel Great Balance+']);
    expect(names('gut', 'protein')).toEqual([]);
  });
});

describe('countByCategory', () => {
  it('counts each category as drawn', () => {
    expect(countByCategory(PRODUCTS)).toEqual({
      all: 14,
      weight: 6,
      protein: 2,
      gut: 3,
      joints: 2,
      heart: 1,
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
