import { isCurrentPage } from './current-page';

describe('isCurrentPage', () => {
  it('matches the page itself and the pages under it', () => {
    expect(isCurrentPage('/blog', '/blog')).toBe(true);
    expect(isCurrentPage('/blog', '/blog/how-to-read-your-a1c-result')).toBe(true);
  });

  it("doesn't match other pages, or every page for home", () => {
    expect(isCurrentPage('/blog', '/blogger')).toBe(false);
    expect(isCurrentPage('/', '/blog')).toBe(false);
    expect(isCurrentPage('/', '/')).toBe(true);
  });
});
