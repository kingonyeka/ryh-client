'use client';

import doctorPhoto from '@/assets/marketing/about/dr-dieter.jpg';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ContentImage } from '@/components/ui/ContentImage';
import { CheckIcon } from '@/components/ui/icons';
import { todayIn, useAvailability } from '@/features/booking';
import type { Enrolment } from '@/features/enrollment';
import { useViewerTimeZone } from '@/hooks/useViewerTimeZone';
import { formatDay, formatTime } from '@/lib/dates';

import { PORTAL_ACTIONS } from '../../constants';

const TITLE_ID = 'halfway-title';
const FIT = 'fit';

/** "Next available: Thu 26, 10:30 AM ET"; nothing until (or unless) the API has a free time. */
function NextAvailable({ now }: { now: Date }) {
  const timeZone = useViewerTimeZone();
  const availability = useAvailability(FIT, timeZone && todayIn(timeZone, now), timeZone);
  const next = availability.data?.nextAvailable;
  if (!next) return null;
  const [weekday, day] = formatDay(next).split(' ');

  return (
    <div className="absolute bottom-2 left-0 flex items-center gap-3 rounded-lg bg-background p-3 shadow-raised">
      <span className="flex flex-col items-center rounded-md bg-accent-subtle px-2 py-1 text-heading">
        <span className="text-caption font-bold text-accent uppercase">{weekday}</span>
        <span className="text-label">{day}</span>
      </span>
      <span>
        <span className="block text-caption text-muted">Next available</span>
        <span className="block text-label text-foreground">{formatTime(next)}</span>
      </span>
    </div>
  );
}

/** D·02: halfway through the program (or past it) with no consultation booked. */
export function HalfwayBand({ progress, now }: { progress: Enrolment['progress']; now: Date }) {
  const { week, of } = progress;
  const weeksLeft = of - week;
  const isHalfway = week * 2 === of;

  return (
    <section
      aria-labelledby={TITLE_ID}
      className="mt-6 flex items-center justify-between gap-10 rounded-lg bg-brand-deep p-6 md:p-10 lg:px-12 lg:py-16"
    >
      <div className="flex max-w-150 flex-1 flex-col items-start">
        <h2 id={TITLE_ID} className="text-h2 text-on-brand md:text-tagline">
          {isHalfway ? 'Halfway there.' : 'Over halfway there.'} Let a physician{' '}
          <span className="text-primary">
            tune your {weeksLeft === 1 ? 'last week' : `next ${weeksLeft} weeks`}.
          </span>
        </h2>
        <p className="mt-5 text-body-lg text-on-brand">
          Dr. Dieter reviews your profile and course progress before the call, then adjusts your
          plan to what your body is telling us.
        </p>
        <ButtonLink href={PORTAL_ACTIONS.book} className="mt-8 w-full md:w-auto md:px-7">
          Book a consultation
        </ButtonLink>
      </div>
      <div className="relative hidden w-98 shrink-0 py-2 lg:block">
        <div className="mx-auto size-70 rounded-full border-2 border-dotted border-primary p-5">
          <div className="relative size-full overflow-hidden rounded-full">
            <ContentImage
              src={doctorPhoto}
              alt=""
              fill
              sizes="236px"
              className="object-cover object-top"
            />
          </div>
        </div>
        <p className="absolute top-2 right-0 flex items-center gap-2 rounded-lg bg-background px-3 py-2 text-caption font-semibold text-foreground shadow-raised">
          <span className="flex size-6 items-center justify-center rounded-full bg-success-50 text-success-800">
            <CheckIcon className="size-4" />
          </span>
          Your {week} weeks reviewed first
        </p>
        <NextAvailable now={now} />
      </div>
    </section>
  );
}
