'use client';

import { useState, type ComponentType } from 'react';

import { Badge } from '@/components/ui/Badge';
import {
  CheckCircleIcon,
  DocumentIcon,
  LockIcon,
  PlayCircleIcon,
  VideoIcon,
  type IconProps,
} from '@/components/ui/icons';
import type { Program } from '@/features/enrollment';
import { cn } from '@/lib/utils';

import { WEEKS_SHOWN } from '../../content';
import { Card } from '../shared/parts';

type Tile = {
  icon: ComponentType<IconProps>;
  tone: string;
  title: string;
  detail: string;
};

function weekTiles({ week, coach }: Program): Tile[] {
  const lessons = week.lessons;
  return [
    {
      icon: VideoIcon,
      tone: 'bg-accent-subtle text-accent',
      title: 'Live class',
      detail: `${week.liveClassMinutes} min with ${coach.name}`,
    },
    {
      icon: PlayCircleIcon,
      tone: 'bg-info-subtle text-info-strong',
      title: 'Lessons',
      detail: lessons ? `${lessons.min}–${lessons.max} short videos` : 'Short videos',
    },
    {
      icon: DocumentIcon,
      tone: 'bg-warning-subtle text-warning-strong',
      title: 'Assignment',
      detail: 'One small change',
    },
    {
      icon: CheckCircleIcon,
      tone: 'bg-success-subtle text-success-strong',
      title: 'Quiz',
      detail: `${week.quizQuestions} questions`,
    },
  ];
}

/** "What a week looks like" (CE·01). */
export function WeekLooksLike({ program }: { program: Program }) {
  return (
    <Card labelledBy="week-looks-title">
      <h2 id="week-looks-title" className="text-h3 text-heading">
        What a week looks like
      </h2>
      <ul className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        {weekTiles(program).map(({ icon: Icon, tone, title, detail }) => (
          <li key={title} className="rounded-lg bg-surface p-4">
            <span
              aria-hidden="true"
              className={cn('flex size-10 items-center justify-center rounded-md', tone)}
            >
              <Icon className="size-5" />
            </span>
            <p className="mt-4 text-body-lg font-semibold text-heading">{title}</p>
            <p className="mt-2 text-caption text-muted">{detail}</p>
          </li>
        ))}
      </ul>
    </Card>
  );
}

/** "Your 12 weeks", locked until they join (CE·01). */
export function LockedWeeks({ program }: { program: Program }) {
  const [isAll, setIsAll] = useState(false);
  const weeks = isAll ? program.weeks : program.weeks.slice(0, WEEKS_SHOWN);
  const hidden = program.weeks.length - WEEKS_SHOWN;

  return (
    <Card labelledBy="locked-weeks-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="locked-weeks-title" className="text-h3 text-heading">
          Your {program.weekCount} weeks
        </h2>
        <Badge tone="neutral" className="px-2 py-1">
          Unlocks when you join
        </Badge>
      </div>
      <ol className="mt-5 divide-y divide-border border-t border-border">
        {weeks.map(({ week, title }) => (
          <li key={week} className="flex items-center gap-4 py-5">
            <span
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-md bg-surface text-caption font-semibold text-heading"
            >
              W{week}
            </span>
            <span className="min-w-0 flex-1 text-body-lg text-heading">
              <span className="sr-only">Week {week}: </span>
              {title}
            </span>
            <LockIcon className="size-5 text-muted" />
            <span className="sr-only">Locked</span>
          </li>
        ))}
      </ol>
      {hidden > 0 && (
        <button
          type="button"
          aria-expanded={isAll}
          onClick={() => setIsAll((value) => !value)}
          className="mt-4 press text-caption font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          {isAll ? 'Show fewer weeks' : `+ ${hidden} more weeks`}
        </button>
      )}
    </Card>
  );
}
