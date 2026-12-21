'use client';

import { useState, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

import { SectionLabel, WeekBadge, type WeekTone } from './parts';

export type WeekRowProps = {
  week: number;
  tone: WeekTone;
  title: string;
  detail: string;
  /** The pill and the button on the right. */
  aside?: ReactNode;
};

/** One week of a tab's list (MT·12, MT·14): its badge, title, a line, then its status. */
export function WeekRow({ week, tone, title, detail, aside }: WeekRowProps) {
  const isNow = tone === 'now';
  return (
    <li
      className={cn(
        'flex flex-col gap-3 px-3 py-4 md:flex-row md:items-center',
        isNow && 'rounded-md bg-orange-50',
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <WeekBadge week={week} tone={tone} />
        <div className="min-w-0">
          <h4
            className={cn(
              'text-body font-semibold',
              tone === 'locked' ? 'text-muted' : 'text-heading',
            )}
          >
            Week {week} · {title}
          </h4>
          <p className="mt-1 text-caption text-muted">{detail}</p>
        </div>
      </div>
      {aside && (
        <div className="flex flex-wrap items-center gap-3 md:shrink-0 md:flex-nowrap md:justify-end">
          {aside}
        </div>
      )}
    </li>
  );
}

type WeekSectionProps = {
  label: string;
  rows: readonly WeekRowProps[];
  /** Show this many, then "+ n more … through Week 12". */
  limit?: number;
  /** "assignments" in "+ 6 more assignments through Week 12". */
  noun?: string;
};

/** A labelled group of rows ("DUE THIS WEEK", "COMING UP"); nothing when it's empty. */
export function WeekSection({ label, rows, limit, noun = 'weeks' }: WeekSectionProps) {
  const [isAll, setIsAll] = useState(false);
  if (rows.length === 0) return null;
  const shown = limit && !isAll ? rows.slice(0, limit) : rows;
  const hidden = rows.length - shown.length;
  const last = rows.at(-1)?.week;

  return (
    <section aria-label={label} className="mt-6">
      <SectionLabel>{label}</SectionLabel>
      <ol className="mt-3 divide-y divide-border border-t border-border">
        {shown.map((row) => (
          <WeekRow key={row.week} {...row} />
        ))}
      </ol>
      {(hidden > 0 || isAll) && (
        <button
          type="button"
          aria-expanded={isAll}
          onClick={() => setIsAll((value) => !value)}
          className="mt-3 press px-3 text-caption font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          {isAll ? 'Show fewer' : `+ ${hidden} more ${noun} through Week ${last ?? ''}`}
        </button>
      )}
    </section>
  );
}
