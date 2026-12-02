import { cn } from '@/lib/utils';

import type { Swatch } from '../constants';

type SwatchListProps = {
  swatches: readonly Swatch[];
  className?: string;
};

/** Colour chips with their token name and hex value (or what the alias is for). */
export function SwatchList({ swatches, className }: SwatchListProps) {
  return (
    <ul className={cn('grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5', className)}>
      {swatches.map((swatch) => (
        <li key={swatch.name} className="flex min-w-0 flex-col gap-1">
          <span
            aria-hidden="true"
            className={cn('mb-1 h-14 rounded-lg border border-border', swatch.className)}
          />
          <span className="truncate text-label text-heading">{swatch.name}</span>
          <span className="text-caption text-muted">{swatch.hex ?? swatch.usage}</span>
        </li>
      ))}
    </ul>
  );
}
