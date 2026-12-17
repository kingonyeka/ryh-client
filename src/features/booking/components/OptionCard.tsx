import type { ComponentType } from 'react';

import {
  BrainIcon,
  CheckCircleIcon,
  HeartPulseIcon,
  PlaySquareIcon,
  StethoscopeIcon,
  UsersIcon,
  type IconProps,
} from '@/components/ui/icons';
import { RADIO_DOT_CLASSES, RADIO_INPUT_CLASSES } from '@/components/ui/Radio';
import { cn } from '@/lib/utils';

import type { OptionIcon, OptionView } from '../options';

const ICONS: Record<OptionIcon, { Icon: ComponentType<IconProps>; tile: string }> = {
  fit: { Icon: StethoscopeIcon, tile: 'bg-orange-50 text-orange-600' },
  strategy: { Icon: HeartPulseIcon, tile: 'bg-orange-50 text-orange-600' },
  program: { Icon: UsersIcon, tile: 'bg-info-50 text-info-700' },
  course: { Icon: BrainIcon, tile: 'bg-success-50 text-success-800' },
  masterclass: { Icon: PlaySquareIcon, tile: 'bg-success-50 text-success-800' },
};

const BELOW_TITLE = 'col-span-2 md:col-span-1 md:col-start-1';

type OptionCardProps = {
  option: OptionView;
  isSelected: boolean;
  onSelect: () => void;
};

/** One way to start (S1): the whole card is a radio; the chosen one has an orange edge. */
export function OptionCard({ option, isSelected, onSelect }: OptionCardProps) {
  const { Icon, tile } = ICONS[option.icon];

  return (
    <label
      className={cn(
        'flex gap-4 rounded-lg border border-border bg-background p-5 md:px-6',
        'has-checked:border-primary has-checked:ring-1 has-checked:ring-primary',
        'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus',
      )}
    >
      <span className="relative flex size-6 shrink-0 self-start md:mt-3">
        <input
          type="radio"
          name="option"
          value={option.key}
          checked={isSelected}
          onChange={onSelect}
          className={cn(
            RADIO_INPUT_CLASSES,
            'checked:border-primary checked:bg-primary focus-visible:outline-none',
          )}
        />
        <span aria-hidden="true" className={cn(RADIO_DOT_CLASSES, 'top-2 left-2')} />
      </span>
      <span
        className={cn(
          'hidden size-12 shrink-0 items-center justify-center rounded-md sm:flex',
          tile,
        )}
      >
        <Icon className="size-6" />
      </span>
      {/* The price has its own column, so a two-line price doesn't push the chips down (S1). On
          phones it sits beside the title only, so the rest gets the card's full width. */}
      <span className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] gap-x-4 md:gap-x-2">
        <span className="flex flex-wrap items-center gap-2 self-start">
          <span className="text-body-md font-bold text-heading">{option.title}</span>
          {option.badge && (
            <span className="inline-flex h-6 items-center rounded-full bg-orange-50 px-2 text-caption font-semibold whitespace-nowrap text-orange-700">
              {option.badge}
            </span>
          )}
        </span>
        <span className="col-start-2 self-start text-right md:row-span-4">
          {option.price && (
            <>
              <span className="block text-subheading text-heading">{option.price.amount}</span>
              <span className="block text-caption text-muted">{option.price.note}</span>
            </>
          )}
        </span>
        <span className={cn(BELOW_TITLE, 'mt-2 flex flex-wrap gap-2')}>
          {option.chips.map((chip) => (
            <span
              key={chip}
              className="inline-flex h-6 items-center rounded-full bg-slate-100 px-2 text-caption font-semibold whitespace-nowrap text-heading"
            >
              {chip}
            </span>
          ))}
        </span>
        <span className={cn(BELOW_TITLE, 'mt-2 text-body-compact text-muted')}>
          {option.description}
        </span>
        {option.creditLine && (
          <span
            className={cn(
              BELOW_TITLE,
              'mt-2 flex items-center gap-2 text-body-sm font-semibold text-success-800',
            )}
          >
            <CheckCircleIcon className="size-4 shrink-0 text-success-500" />
            {option.creditLine}
          </span>
        )}
      </span>
    </label>
  );
}
