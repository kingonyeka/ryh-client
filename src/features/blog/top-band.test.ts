import { makePostList, makePostSummary } from './test-data';
import { pickTopBand, withoutTopBand } from './top-band';

const post = (slug: string) => makePostSummary({ slug, title: slug });

describe('pickTopBand', () => {
  it('puts the featured post first and the team’s first two "Start here" posts beside it', () => {
    const band = pickTopBand(
      makePostList({
        featured: post('featured'),
        startHere: [post('featured'), post('start-1'), post('start-2'), post('start-3')],
        posts: [post('newest')],
      }),
    );

    expect(band?.featured.slug).toBe('featured');
    expect(band?.side.map((p) => p.slug)).toEqual(['start-1', 'start-2']);
  });

  it('fills up with the newest posts, and leads with the newest when nothing is featured', () => {
    const band = pickTopBand(
      makePostList({
        startHere: [post('start-1')],
        posts: [post('a'), post('start-1'), post('b')],
      }),
    );

    expect(band?.featured.slug).toBe('a');
    expect(band?.side.map((p) => p.slug)).toEqual(['start-1', 'b']);
  });

  it('has nothing to show without posts', () => {
    expect(pickTopBand(makePostList({ total: 0, posts: [] }))).toBeNull();
  });
});

describe('withoutTopBand', () => {
  it('leaves the band’s posts out of the grid', () => {
    const posts = [post('a'), post('b'), post('c'), post('d')];
    const band = { featured: post('a'), side: [post('c')] };

    expect(withoutTopBand(posts, band).map((p) => p.slug)).toEqual(['b', 'd']);
    expect(withoutTopBand(posts, null)).toHaveLength(4);
  });
});
