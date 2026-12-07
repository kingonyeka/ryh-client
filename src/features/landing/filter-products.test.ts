import { fromEuroCents, PRODUCTS } from './content/products';
import { countByCategory, filterProducts, paginate } from './filter-products';

const names = (category: Parameters<typeof filterProducts>[1]['category'], query = '') =>
  filterProducts(PRODUCTS, { category, query }).map((product) => product.name);

describe('filterProducts', () => {
  it('keeps everything for All and an empty search', () => {
    expect(names('all')).toHaveLength(16);
    expect(names('all', '   ')).toHaveLength(16);
  });

  it('narrows to a category', () => {
    expect(names('joints')).toEqual(['Bone Complex', 'Joint Mobility']);
  });

  it('matches every word of the search in the name, ignoring case', () => {
    expect(names('all', 'protein')).toEqual(['Everyday Protein', 'Lean Complete Protein']);
    expect(names('all', 'LEAN protein')).toEqual(['Lean Complete Protein']);
    expect(names('gut', 'protein')).toEqual([]);
  });
});

describe('countByCategory', () => {
  it('counts each category as drawn', () => {
    expect(countByCategory(PRODUCTS)).toEqual({
      all: 16,
      weight: 6,
      protein: 3,
      gut: 4,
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

describe('fromEuroCents', () => {
  it('converts the frame’s euro prices to US cents at the fixed rate', () => {
    expect(fromEuroCents(18_031)).toBe(19_473);
    expect(fromEuroCents(0)).toBe(0);
  });
});
