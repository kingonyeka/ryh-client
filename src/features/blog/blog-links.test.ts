import { blogHref, filtersFrom, hasFilters, PAGE_GAP, pageWindow, postHref } from './blog-links';

describe('blog links', () => {
  it('builds the index address with only the filters in use', () => {
    expect(blogHref()).toBe('/blog');
    expect(blogHref({ page: 1 })).toBe('/blog');
    expect(blogHref({ category: 'Sleep & stress', q: 'a1c', page: 2 })).toBe(
      '/blog?category=Sleep+%26+stress&q=a1c&page=2',
    );
    expect(blogHref({ tag: 'Lab results' })).toBe('/blog?tag=Lab+results');
    expect(postHref('how-to-read-your-a1c-result')).toBe('/blog/how-to-read-your-a1c-result');
  });

  it('reads the filters from the address, within the API’s limits', () => {
    expect(filtersFrom({ category: 'Food', q: ' a1c ', page: '3' })).toEqual({
      category: 'Food',
      tag: undefined,
      q: 'a1c',
      page: 3,
    });
    expect(filtersFrom({ q: '', page: 'two' })).toEqual({
      category: undefined,
      tag: undefined,
      q: undefined,
      page: 1,
    });
    expect(filtersFrom({ tag: ['A1c', 'Food'], page: '0' })).toMatchObject({ tag: 'A1c', page: 1 });
    expect(filtersFrom({ q: 'x'.repeat(150) }).q).toHaveLength(100);
  });

  it('knows when the index is filtered', () => {
    expect(hasFilters({ page: 2 })).toBe(false);
    expect(hasFilters({ tag: 'A1c' })).toBe(true);
  });

  it('shows every page when there are few, else the ends and the pages around the current one', () => {
    expect(pageWindow(1, 4)).toEqual([1, 2, 3, 4]);
    expect(pageWindow(1, 14)).toEqual([1, 2, 3, PAGE_GAP, 12, 13, 14]);
    expect(pageWindow(7, 14)).toEqual([1, 2, 3, PAGE_GAP, 6, 7, 8, PAGE_GAP, 12, 13, 14]);
    expect(pageWindow(4, 14)).toEqual([1, 2, 3, 4, 5, PAGE_GAP, 12, 13, 14]);
  });
});
