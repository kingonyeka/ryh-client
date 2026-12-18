'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { Badge } from '@/components/ui/Badge';
import { UsersIcon } from '@/components/ui/icons';
import { ProgressBar } from '@/components/ui/ProgressBar';
import type { Enrolment } from '@/features/enrollment';
import { formatDay } from '@/lib/dates';
import { cn } from '@/lib/utils';

import { cohortLabel } from '../format';
import { COACHING_TABS } from '../links';

const TITLE_ID = 'program-title';
const PERCENT = 100;

/** "January cohort · Tuesdays 7:00 PM ET · with Dr. Dieter · 15 members" */
function cohortLine({ cohort, program }: Enrolment) {
  return [
    cohortLabel(cohort.name),
    cohort.schedule?.replace(' · ', ' '),
    `with ${program.coach.name}`,
    `${cohort.members} members`,
  ]
    .filter(Boolean)
    .join(' · ');
}

/** The program's card above every coaching tab (MT·02): progress, then the five tabs. */
export function ProgramHeader({ enrolment }: { enrolment: Enrolment }) {
  const pathname = usePathname();
  const { progress, program, cohort } = enrolment;
  const label = progress.started
    ? `Week ${progress.week} of ${progress.of}`
    : `Starts ${formatDay(`${cohort.startsOn}T12:00:00Z`, 'UTC')}`;

  return (
    <section
      aria-labelledby={TITLE_ID}
      className="mt-8 rounded-lg border border-border bg-background px-5 pt-5 md:px-7 md:pt-6"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex min-w-0 gap-4">
          <span
            aria-hidden="true"
            className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-info-subtle text-info-strong"
          >
            <UsersIcon className="size-6" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h2 id={TITLE_ID} className="text-h3 text-heading">
                {program.title}
              </h2>
              <Badge tone="info" className="rounded-full px-3 py-1">
                Coaching
              </Badge>
            </div>
            <p className="mt-2 text-body text-muted">{cohortLine(enrolment)}</p>
          </div>
        </div>
        <div className="w-full shrink-0 lg:w-65">
          <p className="flex items-center justify-between text-body font-semibold text-heading">
            {label}
            <span className="text-accent">{progress.percent}%</span>
          </p>
          <ProgressBar
            value={progress.percent}
            max={PERCENT}
            label="Program progress"
            valueText={`${label}, ${progress.percent}%`}
            className="mt-3 h-2 bg-navy-100"
          />
        </div>
      </div>
      <nav aria-label="Coaching" className="mt-4 scrollbar-none overflow-x-auto">
        <ul className="flex gap-7">
          {COACHING_TABS.map(({ label: tab, href }) => {
            const isCurrent = pathname === href;
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={cn(
                    'flex h-12 press items-center border-b-2 text-body whitespace-nowrap',
                    'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus',
                    isCurrent
                      ? 'border-primary font-semibold text-heading'
                      : 'border-transparent text-muted hover:text-heading',
                  )}
                >
                  {tab}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </section>
  );
}
