import { VideoIcon } from '@/components/ui/icons';
import type { MemberBooking } from '@/features/consultations';

import { UPCOMING_PAGES } from '../../constants';
import { formatTime, minutesUntil } from '../../format';
import { HeroPanel } from './HeroPanel';
import { PortalAction } from './PortalAction';

const TITLE_ID = 'home-hero-title';

/** D·01: the waiting room is open. */
export function VisitSoonHero({ booking, now }: { booking: MemberBooking; now: Date }) {
  const minutes = minutesUntil(booking.startsAt, now);
  const { clinician, visitType } = booking;

  return (
    <HeroPanel
      labelledBy={TITLE_ID}
      caption={{ name: clinician.name, detail: clinician.title || 'Lead physician' }}
    >
      <p className="inline-flex items-center gap-2 rounded-md bg-success-800/40 px-3 py-1 text-body text-success-300">
        <span aria-hidden="true" className="size-2 rounded-full bg-success-300" />
        Waiting room is open
      </p>
      <h2
        id={TITLE_ID}
        className="mt-4 max-w-100 text-h2 text-balance text-on-brand @xl:text-tagline"
      >
        {minutes > 0
          ? `Your consultation starts in ${minutes} min`
          : 'Your consultation is starting'}
      </h2>
      <p className="mt-4 text-body-lg text-on-brand-muted">
        {visitType.shortName} · {formatTime(booking.startsAt)} · with {clinician.name}
      </p>
      <div className="mt-6 flex w-full flex-col gap-4 @md:flex-row @md:items-center">
        <PortalAction href={UPCOMING_PAGES.visit} className="h-14 @md:px-8">
          <VideoIcon />
          Join now
        </PortalAction>
        <p className="text-caption text-on-brand-muted @md:max-w-40">
          Quick consent &amp; camera check first · about 1 min
        </p>
      </div>
    </HeroPanel>
  );
}
