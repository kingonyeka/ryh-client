import type { ComponentType } from 'react';

import type { IconProps } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import { SOURCE_STYLES } from '../note-style';
import type { NoteSource } from '../types';

type SourceTileProps = {
  source: NoteSource;
  /** Instead of the source's own icon. */
  icon?: ComponentType<IconProps>;
  className?: string;
};

/** The small coloured square with the icon of where notes come from. */
export function SourceTile({ source, icon, className }: SourceTileProps) {
  const style = SOURCE_STYLES[source];
  const Icon = icon ?? style.icon;
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex size-8 shrink-0 items-center justify-center rounded-md',
        style.colours,
        className,
      )}
    >
      <Icon className="size-5" />
    </span>
  );
}
