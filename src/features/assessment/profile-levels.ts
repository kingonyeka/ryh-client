import type { LevelKey } from './schemas';

// P2·10A/B/C: each level's chip and scale band, mapped to the closest tokens.
export const LEVEL_STYLES: Record<LevelKey, { chip: string; band: string }> = {
  low: { chip: 'bg-success-50 text-success-800', band: 'bg-success-800' },
  mild: { chip: 'bg-info-50 text-info-700', band: 'bg-info-700' },
  moderate: { chip: 'bg-warning-50 text-warning-800', band: 'bg-warning-800' },
  high: { chip: 'bg-error-50 text-error-800', band: 'bg-error-600' },
};

const PERCENT = 100;

/**
 * Where the "You" marker sits along the scale, in %: the bands are equal widths (as drawn), and
 * the marker sits inside its band by the score. Undefined if the score is off the scale.
 */
export function markerPercent(
  scale: readonly { min: number; max: number }[],
  score: number,
): number | undefined {
  const index = scale.findIndex((band) => score >= band.min && score <= band.max);
  const band = scale[index];
  if (!band) return undefined;
  const withinBand = (score - band.min + 0.5) / (band.max - band.min + 1);
  return ((index + withinBand) / scale.length) * PERCENT;
}
