import Link from 'next/link';

import { Countdown } from '@/components/ui/Countdown';
import {
  AddToCalendarButton,
  consultationHref,
  type MemberBooking,
} from '@/features/consultations';
import { countdownParts, formatDay, formatTime } from '@/lib/dates';

import { UPCOMING_PAGES } from '../../constants';
import { HeroPanel } from './HeroPanel';
import { PortalAction } from './PortalAction';

const TITLE_ID = 'home-hero-title';

/** D·03: the next consultation, counting down. */
export function NextVisitHero({ booking, now }: { booking: MemberBooking; now: Date }) {
  const { clinician, visitType, startsAt } = booking;
  const { days, hours, minutes } = countdownParts(startsAt, now);

  return (
    <HeroPanel
      labelledBy={TITLE_ID}
      caption={{ name: clinician.name, detail: clinician.title || 'Lead physician' }}
    >
      <p className="rounded-full bg-brand-raised px-3 py-1 text-caption font-semibold text-on-brand uppercase">
        Your next consultation
      </p>
      <h2 id={TITLE_ID} className="mt-6 max-w-90 text-h2 text-on-brand">
        <Link
          href={consultationHref(booking.id)}
          className="rounded-sm hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          {visitType.name}
        </Link>
      </h2>
      <p className="mt-2 text-body text-on-brand-muted">
        Video call with {clinician.name} · {visitType.minutes} min
      </p>
      <div className="mt-6 flex flex-wrap gap-2">
        <Countdown
          days={days}
          hours={hours}
          minutes={minutes}
          label={`Starts in ${days} days, ${hours} hours and ${minutes} minutes`}
        />
        <p className="flex h-20 flex-col justify-center rounded-lg bg-brand px-4 text-on-brand">
          <span className="text-label">{formatDay(startsAt)}</span>
          <span className="text-body-sm">{formatTime(startsAt)}</span>
        </p>
      </div>
      <div className="mt-6 flex w-full flex-col gap-2 @md:flex-row">
        <AddToCalendarButton feeds={['consultations']} className="@md:px-5" />
        <PortalAction href={UPCOMING_PAGES.reschedule} variant="secondary" className="@md:px-5">
          Reschedule
        </PortalAction>
      </div>
    </HeroPanel>
  );
}
