'use client';

import { useState, type ComponentType, type ReactNode } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Dialog } from '@/components/ui/Dialog';
import { BellIcon, CalendarIcon, CheckCircleIcon, type IconProps } from '@/components/ui/icons';
import { type Program, useWaitlistChange, type Waitlist } from '@/features/enrollment';
import { LEARN_HREFS } from '@/features/learning';
import { FLAGS, useFlag } from '@/features/platform';
import { formatDayWithYear } from '@/lib/dates';
import { cn } from '@/lib/utils';

import { saveReminder } from '../../reminder';
import { startDay } from './CoachingHero';

type StateCardProps = {
  icon: ComponentType<IconProps>;
  tone: string;
  title: string;
  children: ReactNode;
};

/** CE·05 / CE·06: a centred card with a round icon. */
function StateCard({ icon: Icon, tone, title, children }: StateCardProps) {
  return (
    <section
      aria-labelledby="coaching-state-title"
      className="mt-8 rounded-lg border border-border bg-background px-6 py-12 text-center md:py-16"
    >
      <span
        aria-hidden="true"
        className={cn('mx-auto flex size-24 items-center justify-center rounded-full', tone)}
      >
        <Icon className="size-8" />
      </span>
      <h2
        id="coaching-state-title"
        className="mx-auto mt-6 max-w-140 text-h2 text-heading md:text-h1"
      >
        {title}
      </h2>
      {children}
    </section>
  );
}

const BROWSE = (
  <ButtonLink href={LEARN_HREFS.courses} variant="secondary" size="md">
    Browse self-paced courses
  </ButtonLink>
);

/** An ISO time as "Mon 15 Mar 2027" in the browser's zone. */
const dayOf = (iso: string) => formatDayWithYear(iso);

/** CE·05: no cohort takes sign-ups; join the waitlist. */
export function NoCohortOpen({ program }: { program: Program }) {
  const { join } = useWaitlistChange();
  // The admin app can switch the waitlist off (flag `coaching.waitlist`).
  const hasWaitlist = useFlag(FLAGS.coachingWaitlist);
  const opensAt = program.nextSignupsOpenAt;

  return (
    <StateCard
      icon={CalendarIcon}
      tone="bg-accent-subtle text-accent"
      title="No coaching cohort is open right now"
    >
      <p className="mx-auto mt-4 max-w-150 text-body text-muted">
        Every cohort is full.{' '}
        {opensAt
          ? `Sign-ups for the next 12-week cohort with ${program.coach.name} open on ${dayOf(opensAt)}.`
          : `Sign-ups for the next 12-week cohort with ${program.coach.name} open soon.`}
      </p>
      {join.isError && (
        <Alert
          tone="error"
          title="We couldn't add you to the waitlist"
          className="mx-auto mt-6 max-w-120 text-left"
        >
          Please try again.
        </Alert>
      )}
      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        {hasWaitlist && (
          <Button
            variant="primary"
            size="md"
            isLoading={join.isPending}
            onClick={() => join.mutate()}
          >
            Join the waitlist
          </Button>
        )}
        {BROWSE}
      </div>
      {hasWaitlist && (
        <p className="mt-6 flex items-center justify-center gap-2 text-caption text-muted">
          <BellIcon className="size-4" />
          We&apos;ll email you the moment sign-ups open. No payment needed to join the waitlist.
        </p>
      )}
    </StateCard>
  );
}

type OnWaitlistProps = { program: Program; waitlist: Waitlist; email: string };

/** CE·06: their place on the waitlist, a reminder, and "Leave the waitlist". */
export function OnWaitlist({ program, waitlist, email }: OnWaitlistProps) {
  const { leave } = useWaitlistChange();
  const [isLeaving, setIsLeaving] = useState(false);
  // The file is made in the browser, so nothing can tell whether it was added: this only says it
  // was downloaded, until they leave the page.
  const [hasSavedReminder, setHasSavedReminder] = useState(false);
  const opensAt = waitlist.signupsOpenAt ?? program.nextSignupsOpenAt;
  const startsOn = waitlist.cohort?.startsOn ?? program.nextSignupsCohortStartsOn;
  const facts = [
    waitlist.position ? [`#${waitlist.position} on the list`, 'Your place'] : undefined,
    opensAt ? [dayOf(opensAt), 'Sign-ups open'] : undefined,
    startsOn ? [startDay(startsOn), 'Cohort starts'] : undefined,
  ].filter((fact): fact is [string, string] => Boolean(fact));

  return (
    <StateCard
      icon={CheckCircleIcon}
      tone="bg-success-subtle text-success-strong"
      title="You’re on the waitlist"
    >
      <p className="mx-auto mt-4 max-w-150 text-body text-muted">
        We&apos;ll email {email} when sign-ups open{opensAt ? ` on ${dayOf(opensAt)}` : ''}.
        Waitlist members get {waitlist.priorityHours ?? 48} hours to join before anyone else.
      </p>
      {facts.length > 0 && (
        <dl className="mx-auto mt-6 flex w-fit flex-col gap-4 rounded-lg bg-surface px-6 py-4 sm:flex-row sm:gap-6">
          {facts.map(([value, label]) => (
            <div key={label} className="flex flex-col-reverse">
              <dt className="mt-1 text-caption text-muted">{label}</dt>
              <dd className="text-body-lg font-semibold text-heading">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        {opensAt && (
          <Button
            variant={hasSavedReminder ? 'secondary' : 'primary'}
            size="md"
            onClick={() => {
              saveReminder(opensAt, program.title);
              setHasSavedReminder(true);
            }}
          >
            {hasSavedReminder ? 'Download reminder again' : 'Add reminder to calendar'}
          </Button>
        )}
        {BROWSE}
      </div>
      <p role="status" className="mt-4 text-caption text-muted empty:hidden">
        {hasSavedReminder && (
          <span className="inline-flex items-center gap-2">
            <CheckCircleIcon className="size-4 text-success-strong" />
            Reminder downloaded. Open the file to add it to your calendar.
          </span>
        )}
      </p>
      <Button
        variant="tertiary"
        size="sm"
        className="mt-4 text-accent"
        onClick={() => setIsLeaving(true)}
      >
        Leave the waitlist
      </Button>
      <Dialog
        isOpen={isLeaving}
        onClose={() => setIsLeaving(false)}
        labelledBy="leave-waitlist-title"
        className="max-w-110 p-6 text-left"
      >
        <h2 id="leave-waitlist-title" className="text-h3 text-heading">
          Leave the waitlist?
        </h2>
        <p className="mt-3 text-body text-muted">
          You&apos;ll lose your place and won&apos;t get to join first. You can join the waitlist
          again any time.
        </p>
        {leave.isError && (
          <Alert tone="error" title="We couldn't take you off the waitlist" className="mt-4">
            Please try again.
          </Alert>
        )}
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" size="md" onClick={() => setIsLeaving(false)}>
            Stay on the list
          </Button>
          <Button
            variant="primary"
            size="md"
            isLoading={leave.isPending}
            onClick={() => leave.mutate(undefined, { onSuccess: () => setIsLeaving(false) })}
          >
            Leave the waitlist
          </Button>
        </div>
      </Dialog>
    </StateCard>
  );
}
