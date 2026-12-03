import { cn } from '@/lib/utils';

export type NumberedListItem = { number: string; title: string; description: string };

export type NumberedListProps = {
  items: readonly NumberedListItem[];
  /** Highlights this row as the current step; omit for a plain list. */
  activeIndex?: number;
  /** id of the visible text that names the list. */
  labelledBy: string;
};

/** "01 Title / description" rows on the navy side panel. */
export function NumberedList({ items, activeIndex, labelledBy }: NumberedListProps) {
  return (
    <ol aria-labelledby={labelledBy} className="-mx-4 flex flex-col gap-4">
      {items.map((item, index) => {
        const isActive = index === activeIndex;
        return (
          <li
            key={item.number}
            aria-current={isActive ? 'step' : undefined}
            className={cn(
              'flex min-h-20 items-baseline rounded-lg px-4 py-3 short:min-h-16',
              isActive && 'bg-brand-raised',
            )}
          >
            <span
              className={cn(
                'w-12 shrink-0 text-label font-bold',
                isActive ? 'text-primary' : 'text-on-brand-muted',
              )}
            >
              {item.number}
            </span>
            <span className="flex flex-col">
              <span className="text-base font-bold text-on-brand">{item.title}</span>
              <span className="mt-1 text-caption text-on-brand-muted">{item.description}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
