import Link from 'next/link';

import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { DateTile } from '@/components/ui/DateTile';
import { daysUntil, formatDay, formatTime } from '@/lib/dates';

import type { MemberBooking } from '../schemas';
import { consultationHref, visitStatus, type VisitStatus } from '../visit-state';
import { AddToCalendarButton } from './CalendarSyncDialog';
import { CancelAction, RescheduleAction } from './ChangeActions';

/** "Today", "Tomorrow" or "In 9 days" */
function inDays(iso: string, now: Date) {
  const days = daysUntil(iso, now);
  if (days <= 0) return 'Today';
  return days === 1 ? 'Tomorrow' : `In ${days} days`;
}

/** "Thu" */
const weekday = (iso: string) => formatDay(iso).split(' ')[0];

type VisitProps = { booking: MemberBooking; now: Date };

/** C·A: the next consultation, in navy. */
export function NextVisitCard({ booking, now }: VisitProps) {
  const { visitType, startsAt } = booking;
  const href = consultationHref(booking.id);

  return (
    <article
      aria-label={`Next: ${visitType.name}`}
      className="rounded-lg bg-brand-deep p-5 text-on-brand"
    >
      <div className="flex flex-wrap items-center gap-x-3.5 gap-y-3">
        <DateTile date={startsAt} tone="dark" />
        <div className="min-w-0 flex-1 basis-48">
          <h2 className="text-body-lg font-semibold">
            <Link
              href={href}
              className="rounded-sm hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              {visitType.name}
            </Link>
          </h2>
          <p className="mt-1 text-caption">
            {weekday(startsAt)} · {formatTime(startsAt)} · {visitType.minutes} min · Video
          </p>
        </div>
        <span className="rounded-md bg-navy-700 px-2.5 py-1.5 text-caption font-semibold">
          {inDays(startsAt, now)}
        </span>
      </div>
      <div className="mt-8 flex flex-col gap-2 md:flex-row">
        <AddToCalendarButton feeds={['consultations']} size="sm" />
        <RescheduleAction booking={booking} now={now} size="sm" />
        <ButtonLink
          href={href}
          size="sm"
          className="border border-on-brand/20 bg-transparent hover:bg-on-brand/10 active:bg-on-brand/20"
        >
          Details
          <span className="sr-only"> of your next consultation</span>
        </ButtonLink>
        <CancelAction
          booking={booking}
          now={now}
          size="sm"
          className="text-on-brand enabled:hover:bg-on-brand/10 enabled:active:bg-on-brand/20"
        />
      </div>
    </article>
  );
}

const NOTES: Partial<Record<VisitStatus, { label: string; tone: BadgeTone }>> = {
  now: { label: 'Just ended', tone: 'neutral' },
  'no-show': { label: 'You missed this one', tone: 'subtle' },
  missed: { label: "The call didn't happen", tone: 'subtle' },
  cancelled: { label: 'Cancelled', tone: 'subtle' },
  conflict: { label: 'Needs a new time', tone: 'error' },
};

type VisitRowProps = VisitProps & {
  /** Dr. Dieter has published its report. */
  hasReport?: boolean;
};

/** C·A: every other consultation, upcoming or past, with a link to its page. */
export function VisitRow({ booking, now, hasReport = false }: VisitRowProps) {
  const { visitType, clinician, startsAt } = booking;
  const status = visitStatus(booking, now);
  const isAhead = Date.parse(booking.endsAt) > now.getTime() && status !== 'cancelled';
  const note =
    status === 'now' && isAhead
      ? { label: 'Happening now', tone: 'success' as const }
      : NOTES[status];

  return (
    <li className="rounded-lg border border-border bg-background p-4 md:px-5">
      <div className="flex flex-wrap items-center gap-x-3.5 gap-y-3">
        <DateTile date={startsAt} />
        <div className="min-w-0 flex-1 basis-40">
          <h3 className="text-body-lg font-semibold text-heading">{visitType.name}</h3>
          <p className="mt-1 text-caption text-muted">
            {isAhead
              ? `${weekday(startsAt)} · ${formatTime(startsAt)}`
              : `${formatDay(startsAt)} · ${clinician.name}`}{' '}
            · {visitType.minutes} min
          </p>
        </div>
        <ButtonLink href={consultationHref(booking.id)} variant="secondary" size="sm">
          Details
          <span className="sr-only">
            {' '}
            of {visitType.name}, {formatDay(startsAt)}
          </span>
        </ButtonLink>
      </div>
      {(note || status === 'completed') && (
        <p className="mt-3">
          {note ? (
            <Badge tone={note.tone} className="py-1.5">
              {note.label}
            </Badge>
          ) : hasReport ? (
            <Badge tone="success" className="py-1.5 font-semibold">
              Report and recommendations
            </Badge>
          ) : (
            <Badge className="py-1.5">Report on its way</Badge>
          )}
        </p>
      )}
    </li>
  );
}
