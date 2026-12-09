import { cn } from '@/lib/utils';

import { LEVEL_STYLES, markerPercent } from '../profile-levels';
import type { Profile } from '../schemas';

type ScaleBarProps = Pick<Profile, 'scale' | 'score' | 'level'>;

const rangeText = (band: { min: number; max: number }) => `${band.min}–${band.max}`;

/**
 * The four levels with the person's score marked (P2·10). Side by side when the card is wide;
 * stacked, with their own band in bold, when it's narrow (M·P2·10).
 */
export function ScaleBar({ scale, score, level }: ScaleBarProps) {
  const marker = markerPercent(scale, score);

  return (
    <div className="@container">
      {/* Wide: one row of bands with the "You" marker. */}
      <div className="relative hidden pt-9 @2xl:block">
        {marker !== undefined && (
          <span
            className="absolute top-0 flex -translate-x-1/2 flex-col items-center"
            style={{ left: `${marker}%` }}
          >
            <span className="rounded-md bg-navy-900 px-2 py-1 text-caption font-bold whitespace-nowrap text-on-brand">
              You · {score}
            </span>
            <span
              aria-hidden="true"
              className="size-0 border-x-4 border-t-4 border-x-transparent border-t-navy-900"
            />
          </span>
        )}
        <ol className="grid grid-cols-4 gap-1" aria-label="Pattern levels">
          {scale.map((band) => {
            const isYours = band.key === level.key;
            return (
              <li key={band.key} aria-current={isYours ? 'true' : undefined}>
                <span
                  aria-hidden="true"
                  className={cn('block h-1.5 rounded-full', LEVEL_STYLES[band.key].band)}
                />
                <span className="mt-2 flex items-baseline justify-between gap-2">
                  <span
                    className={
                      isYours ? 'text-body-md font-bold text-heading' : 'text-caption text-muted'
                    }
                  >
                    {band.label}
                  </span>
                  <span className="text-caption text-muted">{rangeText(band)}</span>
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Narrow: the bands stacked, theirs in bold. */}
      <ol className="flex flex-col gap-3 @2xl:hidden" aria-label="Pattern levels">
        {scale.map((band) => {
          const isYours = band.key === level.key;
          return (
            <li key={band.key} aria-current={isYours ? 'true' : undefined}>
              <span
                aria-hidden="true"
                className={cn('block h-1.5 rounded-full', LEVEL_STYLES[band.key].band)}
              />
              <span className="mt-2 flex items-baseline justify-between gap-2">
                <span
                  className={
                    isYours ? 'text-body-md font-bold text-heading' : 'text-caption text-muted'
                  }
                >
                  {band.label}
                  {isYours && <span className="font-normal text-muted"> · you, {score}</span>}
                </span>
                <span className="text-caption text-muted">{rangeText(band)}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
