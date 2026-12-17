export type Box = { top: number; left: number; width: number; height: number };
type Size = { width: number; height: number };

/** Around the lit-up element, inside its white ring. */
export const RING_GAP = 8;
/** The card never touches the edge of the screen. */
const EDGE = 16;
/** From the ring to the card: room for the dashed line. */
const LINE = 40;
/** Beside an element, the card starts a little below its top (TR·01, TR·03). */
const BESIDE_DROP = 48;
/** Shorter than this it's a tab or a button: the card goes under or over it, not beside. */
const TALL = 140;

export type Placement = {
  top: number;
  left: number;
  /** The dashed line from the element to the card, in screen pixels. */
  line?: { from: [number, number]; to: [number, number] };
};

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));

/**
 * Where a step's card goes: beside a tall element when there's room, else under it, else over it.
 * With no element it's centred; with no room it sits at the bottom, over part of the element.
 */
export function placeCard(target: Box | undefined, card: Size, screen: Size): Placement {
  const centred = clamp((screen.width - card.width) / 2, EDGE, screen.width);
  if (!target) return { top: Math.max(EDGE, (screen.height - card.height) / 2), left: centred };

  const right = target.left + target.width + RING_GAP;
  const bottom = target.top + target.height + RING_GAP;
  const above = target.top - RING_GAP;
  const middle = target.left + target.width / 2;
  const lowest = screen.height - card.height - EDGE;

  if (target.height >= TALL && right + LINE + card.width + EDGE <= screen.width) {
    const top = clamp(target.top + BESIDE_DROP, EDGE, lowest);
    const left = right + LINE;
    return { top, left, line: { from: [right, top + LINE / 2], to: [left, top + LINE] } };
  }

  const left = clamp(middle - card.width / 2, EDGE, screen.width - card.width - EDGE);
  if (bottom + LINE <= lowest) {
    return {
      top: bottom + LINE,
      left,
      line: { from: [middle, bottom], to: [middle, bottom + LINE] },
    };
  }
  if (above - LINE - card.height >= EDGE) {
    const top = above - LINE - card.height;
    return { top, left, line: { from: [middle, above], to: [middle, above - LINE] } };
  }
  return { top: Math.max(EDGE, lowest), left };
}
