import { layOutGrid, type GridCell } from './grid-cells';
import { makeAd, makePostSummary } from './test-data';

const posts = (count: number) =>
  Array.from({ length: count }, (_, index) => makePostSummary({ slug: `post-${index + 1}` }));

const kinds = (cells: readonly GridCell[]) =>
  cells.map((cell) => (cell.kind === 'post' ? cell.post.slug : cell.kind));

describe('layOutGrid', () => {
  it('puts the Sunday read 6th and the partner ad 9th, with the band after two rows', () => {
    const { before, after } = layOutGrid(posts(10), makeAd());

    expect(kinds(before)).toEqual(['post-1', 'post-2', 'post-3', 'post-4', 'post-5', 'sunday']);
    expect(kinds(after)).toEqual(['post-6', 'post-7', 'ad', 'post-8', 'post-9', 'post-10']);
  });

  it('leaves the ad out when no partner booked the spot', () => {
    const { before, after } = layOutGrid(posts(9), undefined);

    expect(kinds(before)).toHaveLength(6);
    expect(kinds(after)).toEqual(['post-6', 'post-7', 'post-8', 'post-9']);
  });

  it('closes up a short page: the cards follow the last post', () => {
    expect(kinds(layOutGrid(posts(2), makeAd()).before)).toEqual([
      'post-1',
      'post-2',
      'sunday',
      'ad',
    ]);
    expect(kinds(layOutGrid(posts(5), undefined).before)).toEqual([
      'post-1',
      'post-2',
      'post-3',
      'post-4',
      'post-5',
      'sunday',
    ]);
    expect(kinds(layOutGrid(posts(7), makeAd()).after)).toEqual(['post-6', 'post-7', 'ad']);
  });
});
