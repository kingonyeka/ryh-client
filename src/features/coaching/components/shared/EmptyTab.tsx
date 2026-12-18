import type { ComponentType, ReactNode } from 'react';

import type { IconProps } from '@/components/ui/icons';
import { CalendarIcon } from '@/components/ui/icons';
import { AddToCalendarButton } from '@/features/consultations';
import type { Enrolment } from '@/features/enrollment';
import { formatDay, formatTime } from '@/lib/dates';

import { cohortLabel, weekdays } from '../../format';
import { FactRows } from './parts';
import { SideCard } from './TabLayout';

export type HowStep = { icon: ComponentType<IconProps>; title: string; detail: string };

type EmptyTabProps = {
  icon: ComponentType<IconProps>;
  title: string;
  lead: string;
  actions: ReactNode;
  steps: readonly HowStep[];
};

/** "No assignments yet" and "How it works" (MT·13, MT·15, MT·17), inside the tab's card. */
export function EmptyTab({ icon: Icon, title, lead, actions, steps }: EmptyTabProps) {
  return (
    <>
      <div className="mx-auto max-w-150 py-12 text-center">
        <span
          aria-hidden="true"
          className="mx-auto flex size-20 items-center justify-center rounded-lg bg-accent-subtle text-accent"
        >
          <Icon className="size-8" />
        </span>
        <h3 className="mt-6 text-h3 text-heading">{title}</h3>
        <p className="mt-3 text-body text-muted">{lead}</p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">{actions}</div>
      </div>
      <h3 className="text-overline text-muted uppercase">How it works</h3>
      <ol className="mt-3 grid gap-4 md:grid-cols-3">
        {steps.map(({ icon: StepIcon, title: step, detail }, index) => (
          <li key={step} className="rounded-lg bg-surface p-4">
            <p className="flex items-center gap-3 text-heading">
              <span className="flex size-6 items-center justify-center rounded-full bg-background text-caption font-semibold">
                {index + 1}
              </span>
              <StepIcon className="size-4" />
            </p>
            <p className="mt-4 text-body font-semibold text-heading">{step}</p>
            <p className="mt-3 text-caption text-muted">{detail}</p>
          </li>
        ))}
      </ol>
    </>
  );
}

/** "Thu 7 Jan · 7:00 PM ET" */
const when = (iso: string) => `${formatDay(iso)} · ${formatTime(iso)}`;

type StartsSoonCardProps = {
  enrolment: Enrolment;
  /** The third row: the first assignment due, the first quiz or the first replay. */
  first: readonly [string, string] | undefined;
};

/** "Your cohort starts in 5 days" (MT·13, MT·15, MT·17): the first dates and the calendar. */
export function StartsSoonCard({ enrolment, first }: StartsSoonCardProps) {
  const { cohort, progress, welcomeCall, weeks, program } = enrolment;
  const days = progress.startsInDays ?? 0;
  const firstClass = weeks.find(({ week }) => week === 1)?.classAt;
  const rows: (readonly [string, string])[] = [];
  if (welcomeCall) rows.push(['Welcome call', when(welcomeCall.startsAt)]);
  if (firstClass) rows.push(['Week 1 live class', when(firstClass)]);
  if (first) rows.push(first);

  return (
    <SideCard
      id="starts-soon-title"
      icon={CalendarIcon}
      title={`Your cohort starts in ${days} ${days === 1 ? 'day' : 'days'}`}
      lead={[
        cohortLabel(cohort.name),
        `${cohort.members} members`,
        firstClass
          ? `live classes every ${weekdays(firstClass).slice(0, -1)} at ${formatTime(firstClass)} with ${program.coach.name}.`
          : `live classes with ${program.coach.name}.`,
      ].join(' · ')}
    >
      <div className="mt-2">
        <FactRows rows={rows} />
      </div>
      <AddToCalendarButton feeds={['program']} variant="secondary" className="mt-2 w-full">
        Add all classes to calendar
      </AddToCalendarButton>
    </SideCard>
  );
}
