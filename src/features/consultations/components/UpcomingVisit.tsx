import Link from 'next/link';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { DateTile } from '@/components/ui/DateTile';
import { VideoIcon } from '@/components/ui/icons';
import { AddToCalendarButton } from '@/features/calendar-sync';
import { reportHref, type ReportSummary } from '@/features/reports';
import { daysUntil, formatClock, formatDay, formatTime, formatWait } from '@/lib/dates';

import { changeRules, hoursText, timesText } from '../change-visit';
import type { MemberBooking } from '../schemas';
import { canJoin, visitHref } from '../visit-state';
import { RescheduleAction } from './ChangeActions';
import { BeforeYourVisit } from './BeforeYourVisit';

const CONTACT_HREF = '/contact';
const LINK_CLASSES =
  'rounded-sm font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

function startsIn(startsAt: string, now: Date) {
  const days = daysUntil(startsAt, now);
  if (days > 1) return `Starts in ${days} days`;
  if (days === 1) return 'Starts tomorrow';
  return Date.parse(startsAt) > now.getTime()
    ? `Starts in ${formatWait(startsAt, now)}`
    : 'Starting now';
}

/** C·A4: the navy banner with when it starts, the calendar and "Join call". */
function VisitBanner({ booking, now }: { booking: MemberBooking; now: Date }) {
  const { startsAt, clinician, visit } = booking;
  const isOpen = canJoin(booking, now);

  return (
    <div className="flex flex-col gap-5 rounded-lg bg-brand-deep p-5 text-on-brand @3xl:flex-row @3xl:items-center @3xl:gap-6 @3xl:px-7 @3xl:py-6">
      <div className="flex min-w-0 flex-1 items-center gap-4 @3xl:gap-6">
        <DateTile date={startsAt} tone="dark" className="hidden @xs:flex @3xl:h-20 @3xl:w-18" />
        <div className="min-w-0">
          <p className="text-body-lg font-medium md:text-subheading">
            {startsIn(startsAt, now)} · {formatDay(startsAt)}, {formatTime(startsAt)}
          </p>
          <p className="mt-1 text-body-sm text-on-brand-muted">
            {isOpen
              ? `The waiting room is open. ${clinician.name} lets you in from there.`
              : `The waiting room opens ${visit ? `at ${formatClock(visit.checkInFrom)}` : '15 minutes before'}. You'll wait there until ${clinician.name} lets you in.`}
          </p>
        </div>
      </div>
      <div className="flex flex-col gap-3 @sm:flex-row">
        {/* Orange until the call can be joined, which then takes its place (user, 2026-12-17). */}
        <AddToCalendarButton
          variant={isOpen ? 'secondary' : 'primary'}
          tone="brand"
          className="@3xl:px-6"
        />
        {isOpen ? (
          <ButtonLink href={visitHref(booking.id)} size="md" className="@3xl:px-6">
            <VideoIcon />
            Join call
          </ButtonLink>
        ) : (
          <Button size="md" disabled className="@3xl:px-6">
            Join call
          </Button>
        )}
      </div>
    </div>
  );
}

function VisitDetails({ booking }: { booking: MemberBooking }) {
  const { clinician, visitType, startsAt, reference, orderId } = booking;
  const rows = [
    ['Type', 'Video call'],
    ['Length', `${visitType.minutes} min`],
    ['Date', formatDay(startsAt)],
    ['Your time', formatTime(startsAt)],
    ...(reference ? [['Reference', reference]] : []),
  ];
  const rowClasses = 'flex justify-between gap-4 border-b border-border py-2.5 text-body-sm';

  return (
    <section
      aria-label="Visit details"
      className="rounded-lg border border-border bg-background p-5 md:p-6"
    >
      <h2 className="text-subheading font-semibold text-heading">Visit details</h2>
      <div className="mt-4 flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex size-11 items-center justify-center rounded-full bg-orange-50 text-label font-bold text-orange-700"
        >
          DD
        </span>
        <div>
          <p className="text-label font-semibold text-heading">{clinician.name}</p>
          <p className="text-caption text-muted">{clinician.title || 'Lead physician'}</p>
        </div>
      </div>
      <dl className="mt-4">
        {rows.map(([label, value]) => (
          <div key={label} className={rowClasses}>
            <dt className="text-muted">{label}</dt>
            <dd className="text-right font-semibold text-heading">{value}</dd>
          </div>
        ))}
        <div className={rowClasses}>
          <dt className="text-muted">Payment</dt>
          <dd className="text-right font-semibold text-heading">
            {orderId ? (
              <Link href={`/orders/${encodeURIComponent(orderId)}`} className={LINK_CLASSES}>
                See your receipt
              </Link>
            ) : (
              'No charge'
            )}
          </dd>
        </div>
      </dl>
    </section>
  );
}

/** What can still be changed, and until when. Dr. Dieter's own move has its own banner. */
function ChangeNote({ booking }: { booking: MemberBooking }) {
  const { visit } = booking;
  if (!visit || visit.rebookRequested) return null;
  const { changeBy, canCancel, canReschedule } = visit;
  const { freeUntilHours, maxReschedules } = changeRules(booking);
  const contact = (
    <Link href={CONTACT_HREF} className={LINK_CLASSES}>
      contact us
    </Link>
  );
  if (!canCancel) {
    return (
      <p className="rounded-lg bg-surface px-4 py-3.5 text-caption text-foreground">
        It&apos;s less than {hoursText(freeUntilHours)} away, so it can&apos;t be changed here any
        more. If something came up, {contact}.
      </p>
    );
  }
  return (
    <p className="rounded-lg bg-success-subtle px-4 py-3.5 text-caption text-success-strong">
      Free to {canReschedule ? 'reschedule or cancel' : 'cancel'} until {formatDay(changeBy)},{' '}
      {formatClock(changeBy)}.
      {!canReschedule &&
        (maxReschedules > 0 ? (
          <>
            {' '}
            You&apos;ve moved it {timesText(maxReschedules)}. To move it again, {contact}.
          </>
        ) : (
          <> To move it, {contact}.</>
        ))}
    </p>
  );
}

type UpcomingVisitProps = {
  booking: MemberBooking;
  now: Date;
  /** The newest report, from an earlier consultation. */
  lastReport?: ReportSummary;
};

/** C·A4 under the title: the banner, what to do before the call, and its details. */
export function UpcomingVisit({ booking, now, lastReport }: UpcomingVisitProps) {
  return (
    <>
      {booking.visit?.rebookRequested && (
        <Alert tone="warning" title={`${booking.clinician.name} can't make this time`}>
          Please pick a new one. It&apos;s free, and doesn&apos;t count toward your two moves.
          <RescheduleAction booking={booking} now={now} size="sm" className="mt-3 flex w-fit">
            Pick a new time
          </RescheduleAction>
        </Alert>
      )}
      <VisitBanner booking={booking} now={now} />
      <div className="grid items-start gap-6 @4xl:grid-cols-[minmax(0,1fr)_23.75rem]">
        <div className="min-w-0 empty:hidden @4xl:empty:block">
          <BeforeYourVisit booking={booking} now={now} />
        </div>
        <div className="flex min-w-0 flex-col gap-6">
          <VisitDetails booking={booking} />
          <ChangeNote booking={booking} />
          {lastReport && (
            <section aria-label="From your last visit" className="rounded-lg bg-surface p-5 md:p-6">
              <h2 className="text-caption font-bold tracking-wide text-muted uppercase">
                From your last visit
              </h2>
              <p className="mt-2 text-body font-semibold text-heading">
                {lastReport.visitName} · {formatDay(lastReport.visitDate)}
              </p>
              <Link
                href={reportHref(lastReport.id)}
                className="mt-2 inline-block rounded-sm text-body font-bold text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
              >
                Open report
              </Link>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
