import { CheckCircleIcon, DocumentIcon, StarIcon, VideoIcon } from '@/components/ui/icons';
import { RADIO_DOT_CLASSES, RADIO_INPUT_CLASSES } from '@/components/ui/Radio';
import { cn } from '@/lib/utils';

import type { OptionView } from '../options';

const ICONS = { fit: VideoIcon, strategy: DocumentIcon } as const;

type OptionCardProps = {
  option: OptionView;
  isSelected: boolean;
  onSelect: () => void;
  /** BK·03: bookings are paused; shown greyed, nothing to pick. */
  isDisabled?: boolean;
};

/** BK·01–03: one consultation, the whole card a radio; the chosen one is peach with an orange edge. */
export function OptionCard({ option, isSelected, onSelect, isDisabled = false }: OptionCardProps) {
  const Icon = ICONS[option.key];

  return (
    <label
      className={cn(
        'group flex gap-4 rounded-lg border border-border bg-background p-6',
        isDisabled
          ? 'opacity-60'
          : 'press has-checked:border-primary has-checked:bg-orange-50 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus',
      )}
    >
      <span className="relative flex size-6 shrink-0 self-start">
        <input
          type="radio"
          name="option"
          value={option.key}
          checked={isSelected && !isDisabled}
          disabled={isDisabled}
          onChange={onSelect}
          className={cn(
            RADIO_INPUT_CLASSES,
            'checked:border-primary checked:bg-primary focus-visible:outline-none',
          )}
        />
        <span aria-hidden="true" className={cn(RADIO_DOT_CLASSES, 'top-2 left-2')} />
      </span>
      <span
        aria-hidden="true"
        className="hidden size-11 shrink-0 items-center justify-center rounded-md bg-orange-50 text-accent group-has-checked:bg-background sm:flex"
      >
        <Icon className="size-5" />
      </span>
      {/* The price has its own column, so a long title doesn't push it down. On phones it sits
          beside the title only, so the rest gets the card's full width. */}
      <span className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] gap-x-4">
        <span className="flex flex-wrap items-center gap-2 self-start">
          <span className="text-title text-heading">{option.title}</span>
          {option.isRecommended && !isDisabled && (
            <span className="inline-flex h-6 items-center gap-1 rounded-sm bg-brand px-2 text-caption font-semibold whitespace-nowrap text-on-brand">
              <StarIcon aria-hidden="true" className="size-3" />
              Recommended for you
            </span>
          )}
        </span>
        <span className="col-start-2 row-span-1 self-start text-right md:row-span-5">
          {option.price && (
            <>
              <span className="block text-h2 text-heading">{option.price.amount}</span>
              <span className="block text-caption text-muted">
                {option.price.currency} · one-time
              </span>
            </>
          )}
        </span>
        <span className="col-span-2 mt-2 flex flex-wrap gap-2 md:col-span-1 md:col-start-1">
          {option.chips.map((chip) => (
            <span
              key={chip}
              className="inline-flex h-6 items-center rounded-sm bg-navy-50 px-2 text-caption font-semibold whitespace-nowrap text-heading"
            >
              {chip}
            </span>
          ))}
        </span>
        <span className="col-span-2 mt-3 text-body text-muted md:col-span-1 md:col-start-1">
          {option.description}
        </span>
        {option.creditLine && (
          <span className="col-span-2 mt-2 flex items-start gap-2 text-caption font-bold text-success-800 md:col-span-1 md:col-start-1">
            <CheckCircleIcon className="mt-0.5 size-4 shrink-0" />
            {option.creditLine}
          </span>
        )}
        {option.reason && !isDisabled && (
          <span className="col-span-2 mt-3 text-caption text-foreground md:col-span-1 md:col-start-1">
            {option.reason}
          </span>
        )}
      </span>
    </label>
  );
}
