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
        'flex gap-4 rounded-lg border border-border bg-background p-5 md:gap-5 md:p-6',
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
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <span className="text-body-lg font-bold text-heading">{option.title}</span>
          {option.badge && (
            <span className="inline-flex h-6 items-center rounded-full bg-orange-50 px-2 text-caption font-semibold text-orange-700">
              {option.badge}
            </span>
          )}
        </span>
        <span className="mt-2 flex flex-wrap gap-2">
          {option.chips.map((chip) => (
            <span
              key={chip}
              className="inline-flex h-6 items-center rounded-full bg-slate-100 px-2 text-caption font-semibold text-heading"
            >
              {chip}
            </span>
          ))}
        </span>
        <span className="mt-3 block text-body-md text-muted">{option.description}</span>
        {option.creditLine && (
          <span className="mt-2 flex items-center gap-2 text-body-compact font-semibold text-success-800">
            <CheckCircleIcon className="size-4 text-success-500" />
            {option.creditLine}
          </span>
        )}
      </span>
      {/* Its own column, so a two-line price doesn't push the chips down (S1). */}
      {option.price && (
        <span className="shrink-0 text-right">
          <span className="block text-h3 text-heading">{option.price.amount}</span>
          <span className="block text-caption text-muted">{option.price.note}</span>
        </span>
      )}
    </label>
  );
}
