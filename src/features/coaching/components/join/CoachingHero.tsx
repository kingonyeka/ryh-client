import doctorPhoto from '@/assets/marketing/about/dr-dieter.jpg';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ContentImage } from '@/components/ui/ContentImage';
import type { Program } from '@/features/enrollment';
import { formatDayWithYear } from '@/lib/dates';

import { COACH_CARD, COURSE_MODULES } from '../../content';
import { COACHING_HREFS } from '../../links';

const TITLE_ID = 'join-coaching-title';

/** A start date (YYYY-MM-DD) as "Mon 11 Jan 2027", whatever the browser's zone. */
export const startDay = (day: string) => formatDayWithYear(`${day}T12:00:00Z`, 'UTC');

/** CE·01's navy hero: what coaching is, and the next cohort. */
export function CoachingHero({ program }: { program: Program }) {
  const next = program.nextCohort;
  const stats = [
    [program.weekCount, 'live classes'],
    [program.maxPeople, 'people max'],
    [COURSE_MODULES, 'course modules included'],
  ] as const;

  return (
    <section
      aria-labelledby={TITLE_ID}
      className="@container mt-8 grid gap-8 rounded-lg bg-brand-deep p-6 md:p-10 lg:grid-cols-[minmax(0,1fr)_23.75rem]"
    >
      <div className="min-w-0">
        <p className="text-overline text-on-brand uppercase">
          12-week coaching with {program.coach.name}
        </p>
        <h2 id={TITLE_ID} className="mt-6 text-h1-mobile text-on-brand md:text-display">
          Change your metabolism with a doctor in your corner
        </h2>
        <p className="mt-6 max-w-185 text-body-lg text-on-brand-muted">
          Meet {program.coach.name} live every week with up to {program.maxPeople - 1} other people.
          Learn what is driving your weight, try one change at a time, and get answers as you go.
        </p>
        <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-4">
          {stats.map(([value, label]) => (
            <div key={label} className="flex flex-col-reverse">
              <dt className="mt-2 text-caption text-on-brand-muted">{label}</dt>
              <dd className="text-h2 text-on-brand">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href={COACHING_HREFS.join} variant="primary" size="md">
            Join the next cohort
          </ButtonLink>
          <ButtonLink href={COACHING_HREFS.sampleWeek} variant="secondary" size="md">
            See a sample week
          </ButtonLink>
        </div>
        {next && (
          <p className="mt-6 flex items-center gap-2 text-caption text-on-brand">
            <span aria-hidden="true" className="size-2 rounded-full bg-warning-400" />
            Next cohort starts {startDay(next.startsOn)} · {next.placesLeft} of {next.capacity}{' '}
            places left
          </p>
        )}
      </div>
      <div className="relative min-h-80 overflow-hidden rounded-lg bg-orange-600 lg:mt-4 lg:h-100 lg:min-h-0">
        <ContentImage
          src={doctorPhoto}
          alt="Dr. Dieter in navy scrubs, smiling with his arms folded"
          fill
          sizes="(min-width: 1200px) 380px, 100vw"
          className="object-cover object-top"
        />
        <p className="absolute bottom-4 left-4 rounded-md bg-background px-4 py-3">
          <span className="block text-body font-semibold text-heading">{COACH_CARD.name}</span>
          <span className="mt-1 block text-caption text-muted">{COACH_CARD.role}</span>
        </p>
      </div>
    </section>
  );
}
