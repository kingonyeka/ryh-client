import type { ComponentType } from 'react';

import {
  BrainIcon,
  ChartSquareIcon,
  HeartPulseIcon,
  ScaleIcon,
  type IconProps,
} from '@/components/ui/icons';
import { RadioCard } from '@/components/ui/RadioCard';
import { cn } from '@/lib/utils';

import { mainGoalSchema, type MainGoal, type QuestionOption } from '../schemas';

// Icon tiles per goal (P2·02), drawn with the app's line icons.
const GOAL_TILES: Record<MainGoal, { Icon: ComponentType<IconProps>; tile: string }> = {
  lose_weight: { Icon: ScaleIcon, tile: 'bg-orange-100 text-orange-600' },
  health_markers: { Icon: HeartPulseIcon, tile: 'bg-slate-200 text-heading' },
  more_energy: { Icon: ChartSquareIcon, tile: 'bg-success-300 text-heading' },
  understand_metabolism: { Icon: BrainIcon, tile: 'bg-warning-400 text-heading' },
};

function GoalTile({ value }: { value: string }) {
  const goal = mainGoalSchema.safeParse(value);
  if (!goal.success) return null;
  const { Icon, tile } = GOAL_TILES[goal.data];
  return (
    <span className={cn('flex size-12 items-center justify-center rounded-md', tile)}>
      <Icon className="size-6" />
    </span>
  );
}

type GoalChoiceProps = {
  name: string;
  labelledBy: string;
  options: readonly QuestionOption[];
  value: string | null;
  onChange: (value: string) => void;
};

/** Q1 "What's your main goal?": one card per goal, two columns when the card is wide enough. */
export function GoalChoice({ name, labelledBy, options, value, onChange }: GoalChoiceProps) {
  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className="grid gap-4 @lg:grid-cols-2">
      {options.map((option) => (
        <RadioCard
          key={option.value}
          name={name}
          value={option.value}
          checked={value === option.value}
          onChange={() => onChange(option.value)}
          media={<GoalTile value={option.value} />}
          title={option.label}
          description={option.description}
        />
      ))}
    </div>
  );
}
