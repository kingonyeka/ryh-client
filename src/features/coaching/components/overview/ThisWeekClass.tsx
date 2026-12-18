'use client';

import doctorPhoto from '@/assets/marketing/about/dr-dieter.jpg';
import { ContentImage } from '@/components/ui/ContentImage';
import type { ClassSession } from '@/features/enrollment';
import { useNow } from '@/hooks/useNow';
import { formatTime, formatWait } from '@/lib/dates';

import { dayAndTime } from '../../format';
import { LATER_PAGES } from '../../links';
import { LaterAction } from '../shared/parts';

const TITLE_ID = 'this-week-class-title';
const OPEN_STATES = new Set(['joinable', 'live']);

/** The red label: "Live tonight · 7:00 PM ET", "Live now", or the day and time. */
function classLabel(session: ClassSession) {
  if (session.state === 'cancelled') return 'Cancelled';
  if (OPEN_STATES.has(session.state)) return 'Live now';
  if (session.state === 'today') return `Live tonight · ${formatTime(session.startsAt)}`;
  if (session.state === 'ended') return 'Ended';
  return dayAndTime(session.startsAt);
}

/** MT·02's navy card: this week's live class and "Join live class". */
export function ThisWeekClass({ session }: { session: ClassSession }) {
  const now = useNow();
  const isAhead = now ? Date.parse(session.startsAt) > now.getTime() : false;
  const isOpen = OPEN_STATES.has(session.state);
  const isOver = session.state === 'ended' || session.state === 'cancelled';
  const meta = [
    `${session.minutes} min`,
    'group video call',
    isAhead && now ? `starts in ${formatWait(session.startsAt, now)}` : undefined,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <section
      aria-labelledby={TITLE_ID}
      className="@container flex flex-col gap-6 rounded-lg bg-brand-deep p-6 md:flex-row md:items-center"
    >
      <div className="relative hidden h-38 w-45 shrink-0 overflow-hidden rounded-lg bg-orange-600 @2xl:block">
        <ContentImage
          src={doctorPhoto}
          alt=""
          fill
          sizes="180px"
          className="object-cover object-top"
        />
      </div>
      <div className="min-w-0">
        <p className="inline-block rounded-md bg-error-subtle px-2 py-1 text-caption text-error-strong">
          {classLabel(session)}
        </p>
        <h2 id={TITLE_ID} className="mt-3 text-h3 text-on-brand">
          Week {session.week} · {session.title}
        </h2>
        <p className="mt-3 text-caption text-on-brand-muted">{meta}</p>
        {!isOver && (
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <LaterAction href={LATER_PAGES.liveClass?.(session.id)}>Join live class</LaterAction>
            {!isOpen && <p className="text-caption text-on-brand-muted">Opens 10 min before</p>}
          </div>
        )}
      </div>
    </section>
  );
}
