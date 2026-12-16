// Share of each gap between two dots that the line waits at the first dot before it moves on
// (user: "short breaks at each mark").
const HOLD_SHARE = 0.4;

/** Starts and stops gently, so the line settles onto each dot. */
const easeInOut = (t: number) => t * t * (3 - 2 * t);

export type StoryLine = {
  /** How far the drawn line reaches past the first dot (px). */
  tip: number;
  /** The step whose dot the line has reached last: the active one. */
  activeIndex: number;
};

/**
 * The About timeline's line as the reader scrolls (user, 2026-12-12). `reach` is how far the
 * reading point has passed the first dot and `stops` the dots' offsets from it, in order (the
 * first is 0). The line holds at each dot for part of the way, then eases on to the next, so the
 * last step only becomes active once the reading point is at its dot.
 */
export function storyLineAt(reach: number, stops: readonly number[]): StoryLine {
  for (let index = 0; index < stops.length - 1; index += 1) {
    const start = stops[index] ?? 0;
    const end = stops[index + 1] ?? start;
    if (reach >= end) continue;

    const holdUntil = start + (end - start) * HOLD_SHARE;
    if (reach <= holdUntil) return { tip: start, activeIndex: index };
    const moved = easeInOut((reach - holdUntil) / (end - holdUntil));
    return { tip: start + (end - start) * moved, activeIndex: index };
  }
  return { tip: stops.at(-1) ?? 0, activeIndex: Math.max(0, stops.length - 1) };
}
