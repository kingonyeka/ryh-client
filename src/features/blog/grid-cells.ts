import type { Ad, PostSummary } from './schemas';

/** BL4·01's grid, in reading order: posts, the Sunday read card and a partner's ad. */
export type GridCell =
  { kind: 'post'; post: PostSummary } | { kind: 'sunday' } | { kind: 'ad'; ad: Ad };

/** Places in the grid (0-based), as drawn on a three-column desktop. */
const SUNDAY_CELL = 5;
const AD_CELL = 8;
/** The consultation band spans the grid after its first two rows. */
const BAND_AFTER_CELLS = 6;

export type GridLayout = { before: GridCell[]; after: GridCell[] };

/**
 * Where everything goes: the Sunday read in the 6th place and the partner's ad in the 9th, with
 * the consultation band between the cells `before` and `after` it. With fewer posts the cards
 * follow the last post, so a short page closes up rather than leaving holes.
 */
export function layOutGrid(posts: readonly PostSummary[], ad: Ad | undefined): GridLayout {
  const cells: GridCell[] = [];
  let hasSunday = false;
  let hasAd = !ad;
  const place = () => {
    if (!hasSunday && cells.length === SUNDAY_CELL) {
      cells.push({ kind: 'sunday' });
      hasSunday = true;
    }
    if (!hasAd && ad && cells.length === AD_CELL) {
      cells.push({ kind: 'ad', ad });
      hasAd = true;
    }
  };

  for (const post of posts) {
    place();
    cells.push({ kind: 'post', post });
  }
  place();
  if (!hasSunday) cells.push({ kind: 'sunday' });
  if (!hasAd && ad) cells.push({ kind: 'ad', ad });

  return { before: cells.slice(0, BAND_AFTER_CELLS), after: cells.slice(BAND_AFTER_CELLS) };
}
