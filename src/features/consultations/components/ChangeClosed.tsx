import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ClockIcon, MessageIcon, VideoIcon } from '@/components/ui/icons';
import { minutesUntil } from '@/lib/dates';

import type { ChangeState } from '../change-visit';
import type { MemberBooking } from '../schemas';
import { consultationHref } from '../visit-state';
import { CurrentBooking } from './ChangeParts';

// TODO(slice 6): a new message to the care team, once Messages is built.
export const CARE_TEAM_HREF = '/contact';
const MINUTES_PER_HOUR = 60;

/** Why it can't be changed here. */
export type ClosedState = Exclude<ChangeState, 'open'>;

const COPY: Record<ClosedState, { title: string; heading: string; body: string }> = {
  'too-late': {
    title: "It's less than 24 hours to go",
    heading: 'Changes now go through the care team',
    body: "Can't make it, or need a different time? Send a message and the care team will talk you through your options.",
  },
  'moved-twice': {
    title: "You've moved this visit twice",
    heading: 'Another move goes through the care team',
    body: 'Two moves is the most you can make here. Send a message and the care team will help. You can still cancel it yourself until 24 hours before.',
  },
  closed: {
    title: "This visit can't be changed any more",
    heading: 'It has started, finished or been cancelled',
    body: 'Its page shows where it stands now. If something went wrong, the care team will help.',
  },
};

export const closedTitle = (state: ClosedState) => COPY[state].title;

/** 18 "hours", or 45 "minutes" in the last hour */
function timeLeft(startsAt: string, now: Date) {
  const minutes = minutesUntil(startsAt, now);
  const isHours = minutes >= MINUTES_PER_HOUR;
  const count = isHours ? Math.floor(minutes / MINUTES_PER_HOUR) : minutes;
  return { count, unit: `${isHours ? 'hour' : 'minute'}${count === 1 ? '' : 's'}` };
}

type ChangeClosedProps = {
  booking: MemberBooking;
  now: Date;
  state: ClosedState;
  /** Closes the drawer; on a page, "Keep my visit" goes to the visit instead. */
  onKeep?: () => void;
};

/** RS·06: it can't be changed here any more, and what to do instead. */
export function ChangeClosed({ booking, now, state, onKeep }: ChangeClosedProps) {
  const { heading, body } = COPY[state];
  const { count, unit } = timeLeft(booking.startsAt, now);
  const isTooLate = state === 'too-late';
  const isClosed = state === 'closed';

  return (
    <>
      {!isClosed && (
        <CurrentBooking startsAt={booking.startsAt}>
          {isTooLate && (
            <span className="inline-flex items-center gap-1.5 rounded-md bg-accent-subtle px-2 py-1 text-caption font-semibold text-accent">
              <ClockIcon className="size-4" />
              In {count} {unit}
            </span>
          )}
        </CurrentBooking>
      )}
      <div className="flex flex-col gap-5 rounded-md bg-slate-100 p-6 md:flex-row md:items-center">
        {isTooLate && (
          <p className="flex size-24 shrink-0 flex-col items-center justify-center rounded-md bg-background text-heading">
            <span className="text-h2">{count}</span>
            <span className="text-caption text-muted">{unit} to go</span>
          </p>
        )}
        <div>
          <h3 className="text-body-lg font-bold text-heading">{heading}</h3>
          <p className="mt-1 text-body text-muted">{body}</p>
        </div>
      </div>
      <section aria-label="Your options" className="flex flex-col gap-3">
        <h3 className="text-caption font-bold text-muted">Your options</h3>
        <div className="rounded-md border border-primary p-5 shadow-raised">
          <div className="flex items-start gap-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-accent-subtle text-primary">
              <MessageIcon className="size-5" />
            </span>
            <div>
              <h4 className="text-body-lg font-bold text-heading">Message the care team</h4>
              <p className="text-body text-muted">
                Tell them what&apos;s changed. No need to call.
              </p>
            </div>
          </div>
          <ButtonLink href={CARE_TEAM_HREF} size="md" isFullWidth className="mt-4">
            <MessageIcon className="hidden size-5 min-[24rem]:block" />
            Message the care team
          </ButtonLink>
        </div>
        <div className="flex flex-col items-start gap-4 rounded-md border border-border p-5 md:flex-row md:items-center">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-success-300 text-heading">
            <VideoIcon className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h4 className="text-body-lg font-bold text-heading">
              {isClosed ? 'Check the visit' : 'Still able to make it?'}
            </h4>
            <p className="text-body text-muted">
              {isClosed
                ? 'See what happened and what comes next.'
                : 'The waiting room opens 15 minutes before the call.'}
            </p>
          </div>
          {onKeep && !isClosed ? (
            <Button variant="secondary" size="sm" onClick={onKeep}>
              Keep my visit
            </Button>
          ) : (
            <ButtonLink href={consultationHref(booking.id)} variant="secondary" size="sm">
              {isClosed ? 'See the visit' : 'Keep my visit'}
            </ButtonLink>
          )}
        </div>
      </section>
    </>
  );
}
