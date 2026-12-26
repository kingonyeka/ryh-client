import { ClockIcon } from '@/components/ui/icons';
import { AddToCalendarButton } from '@/features/calendar-sync';
import type { ClassSession, Enrolment } from '@/features/enrollment';
import { classHref } from '@/features/learning';
import {
  formatClock,
  formatDay,
  formatTimeRange,
  formatWait,
  isEvening,
  minutesUntil,
} from '@/lib/dates';
import { cn } from '@/lib/utils';

import { HeroPanel } from './HeroPanel';
import { PortalAction } from './PortalAction';

const TITLE_ID = 'home-hero-title';
const MAX_FACES = 4;
const FACE_COLORS = ['bg-orange-100', 'bg-info-50', 'bg-success-50', 'bg-warning-50'] as const;
const FACE_CLASSES =
  '-ml-3 flex size-9 items-center justify-center rounded-full border-2 border-background text-eyebrow text-navy-900 first:ml-0';

/** The group's initials. The API doesn't say who plans to come, so this is everyone in it. */
function Classmates({ members }: { members: Enrolment['members'] }) {
  const others = members.filter((member) => !member.you);
  if (others.length === 0) return null;
  const faces = others.slice(0, MAX_FACES);
  const more = others.length - faces.length;

  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      <span aria-hidden="true" className="flex">
        {faces.map((member, index) => (
          <span key={`${member.name}-${index}`} className={cn(FACE_CLASSES, FACE_COLORS[index])}>
            {member.initials}
          </span>
        ))}
        {more > 0 && <span className={cn(FACE_CLASSES, 'bg-navy-200')}>+{more}</span>}
      </span>
      <span className="text-body-sm text-on-brand-muted">
        You and {others.length} {others.length === 1 ? 'classmate' : 'classmates'}
      </span>
    </div>
  );
}

function classLabel(session: ClassSession, hasStarted: boolean) {
  if (hasStarted) return 'Live now';
  return isEvening(new Date(session.startsAt)) ? 'Live class tonight' : 'Live class today';
}

type LiveClassHeroProps = { session: ClassSession; members: Enrolment['members']; now: Date };

/** D·01b: this week's live class is today. */
export function LiveClassHero({ session, members, now }: LiveClassHeroProps) {
  const hasStarted = minutesUntil(session.startsAt, now) === 0;
  const isJoinOpen = Date.parse(session.joinOpensAt) <= now.getTime();

  return (
    <HeroPanel labelledBy={TITLE_ID}>
      <p className="inline-flex items-center gap-2 rounded-md bg-error-50 px-2 py-1 text-caption text-error-700">
        <span aria-hidden="true" className="size-2 rounded-full bg-error-700" />
        {classLabel(session, hasStarted)}
      </p>
      <h2 id={TITLE_ID} className="mt-4 text-h2 text-on-brand">
        Week {session.week} · {session.title}
      </h2>
      <p className="mt-4 text-body text-on-brand-muted">
        {formatDay(session.startsAt)} · {formatTimeRange(session.startsAt, session.endsAt)} · Group
        video call with Dr. Dieter
      </p>
      {!hasStarted && (
        <p className="mt-4 flex items-center gap-3 text-body-lg font-semibold text-on-brand">
          <ClockIcon />
          Starts in {formatWait(session.startsAt, now)}
        </p>
      )}
      <Classmates members={members} />
      <div className="mt-6 flex w-full flex-col gap-3 @md:flex-row @md:flex-wrap @md:items-center">
        <PortalAction href={classHref(session.id)} className="@md:w-46">
          Join live class
        </PortalAction>
        <AddToCalendarButton
          calendar="program"
          variant="secondary"
          tone="brand"
          className="@md:w-46"
        />
        {!isJoinOpen && (
          <p className="text-caption text-on-brand-muted">
            Join opens at {formatClock(session.joinOpensAt)}
          </p>
        )}
      </div>
    </HeroPanel>
  );
}
