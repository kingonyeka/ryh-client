import { cn } from '@/lib/utils';

import { CheckIcon } from './icons';

export type NumberedListItem = { number: string; title: string; description: string };

export type NumberedListProps = {
  items: readonly NumberedListItem[];
  /** Highlights this row as the current step (earlier rows show as done); omit for a plain list. */
  activeIndex?: number;
  /**
   * Whether the rows are steps (default). Without steps, the highlighted row is only a visual
   * accent: screen readers don't hear it as the current step (log-in panel, user).
   */
  isStepList?: boolean;
  /** id of the visible text that names the list. */
  labelledBy: string;
};

/** "01 Title / description" rows on the navy side panel. */
export function NumberedList({
  items,
  activeIndex,
  labelledBy,
  isStepList = true,
}: NumberedListProps) {
  return (
    <ol aria-labelledby={labelledBy} className="-mx-4 flex flex-col gap-4">
      {items.map((item, index) => {
        const isActive = index === activeIndex;
        const isDone = activeIndex !== undefined && index < activeIndex;
        return (
          <li
            key={item.number}
            aria-current={isActive && isStepList ? 'step' : undefined}
            className={cn(
              'relative flex min-h-20 items-baseline rounded-lg px-4 py-3 short:min-h-16',
              isActive && 'bg-brand-raised',
            )}
          >
            {isActive && (
              <span
                aria-hidden="true"
                className="absolute inset-y-3 left-0 w-1 rounded-full bg-primary"
              />
            )}
            <span
              className={cn(
                'w-12 shrink-0 text-label font-bold',
                isActive || isDone ? 'text-primary' : 'text-on-brand-muted',
              )}
            >
              {isDone ? (
                <>
                  <CheckIcon strokeWidth={2.5} className="size-4" />
                  <span className="sr-only">Done: </span>
                </>
              ) : (
                item.number
              )}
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
