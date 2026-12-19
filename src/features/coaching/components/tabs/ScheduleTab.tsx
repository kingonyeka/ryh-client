'use client';

import { CalendarIcon, ClockIcon } from '@/components/ui/icons';
import { AddToCalendarButton } from '@/features/consultations';
import { useSchedule, type Schedule, type ScheduledClass } from '@/features/enrollment';
import { formatTimeRange } from '@/lib/dates';
import { cn } from '@/lib/utils';
import { zoneName } from '@/lib/time-zone';

import { byMonth, weekdayAndDay, weekdays } from '../../format';
import { LATER_PAGES } from '../../links';
import { LaterAction, Pill, SectionLabel } from '../shared/parts';
import { SideCard, TabCard, TAB_GRID } from '../shared/TabLayout';
import { TabQuery } from '../shared/TabQuery';

const NOW_STATES = new Set(['today', 'joinable', 'live']);

/** "TUE / 26", orange for tonight's class. */
function DayTile({ iso, isNow }: { iso: string; isNow: boolean }) {
  const { weekday, day } = weekdayAndDay(iso);
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex h-13 w-13 shrink-0 flex-col items-center justify-center rounded-md',
        isNow ? 'bg-primary text-on-primary' : 'bg-surface text-heading',
      )}
    >
      <span className="text-caption font-semibold uppercase">{weekday}</span>
      <span className="text-title">{day}</span>
    </span>
  );
}

function ClassAction({ session }: { session: ScheduledClass }) {
  if (session.cancelled) return <Pill tone="neutral">Cancelled</Pill>;
  if (NOW_STATES.has(session.state)) {
    return (
      <>
        <Pill tone="error">{session.state === 'today' ? 'Tonight' : 'Live now'}</Pill>
        <LaterAction href={LATER_PAGES.liveClass?.(session.id)} className="md:w-46">
          Join live class
        </LaterAction>
      </>
    );
  }
  if (session.state === 'ended') {
    return (
      <>
        <Pill tone={session.attended ? 'success' : 'neutral'}>
          {session.attended ? 'Attended' : 'Missed'}
        </Pill>
        {session.replay.ready ? (
          <LaterAction
            href={LATER_PAGES.replay?.(session.id)}
            variant="secondary"
            className="md:w-46"
          >
            Watch replay
          </LaterAction>
        ) : (
          <span className="text-caption text-muted md:w-46 md:text-center">Replay on its way</span>
        )}
      </>
    );
  }
  return (
    <AddToCalendarButton feeds={['program']} variant="tertiary" className="md:w-46">
      Add to calendar
      <span className="sr-only"> (every class)</span>
    </AddToCalendarButton>
  );
}

function ClassRow({ session, coach }: { session: ScheduledClass; coach: string }) {
  const isNow = NOW_STATES.has(session.state);
  return (
    <li
      aria-current={isNow ? 'date' : undefined}
      className={cn(
        'flex flex-col gap-3 px-3 py-4 md:flex-row md:items-center',
        isNow && 'rounded-md bg-orange-50',
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <DayTile iso={session.startsAt} isNow={isNow} />
        <div className="min-w-0">
          <h4 className="text-body font-semibold text-heading">
            Week {session.week} · {session.title}
          </h4>
          <p className="mt-1 text-caption text-muted">
            {formatTimeRange(session.startsAt, session.endsAt)} · Group video · {coach}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3 md:justify-end">
        <ClassAction session={session} />
      </div>
    </li>
  );
}

/** "Tuesdays · 7:00–8:00 PM Eastern Time (ET)", in the browser's zone. */
function scheduleLine(first: ScheduledClass | undefined) {
  if (!first) return '';
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const long = new Intl.DateTimeFormat('en-US', { timeZone: zone, timeZoneName: 'long' })
    .formatToParts(new Date(first.startsAt))
    .find((part) => part.type === 'timeZoneName')?.value;
  const range = formatTimeRange(first.startsAt, first.endsAt).replace(/ \S+$/, '');
  const short = zoneName(zone);
  return `${weekdays(first.startsAt)} · ${range} ${long ?? ''}${short ? ` (${short})` : ''}`;
}

function ScheduleView({ schedule, coach }: { schedule: Schedule; coach: string }) {
  // Week 0 is the welcome call, which isn't one of the weekly classes.
  const classes = schedule.sessions.filter(({ week }) => week > 0);
  const zone = zoneName(Intl.DateTimeFormat().resolvedOptions().timeZone);

  return (
    <div className={TAB_GRID}>
      <TabCard
        id="schedule-title"
        title={`${classes.length} live classes`}
        lead={scheduleLine(classes[0])}
      >
        {byMonth(classes, (session) => session.startsAt).map(({ month, items }) => (
          <section key={month} aria-label={month} className="mt-6">
            <SectionLabel>{month}</SectionLabel>
            <ol className="mt-3 divide-y divide-border border-t border-border">
              {items.map((session) => (
                <ClassRow key={session.id} session={session} coach={coach} />
              ))}
            </ol>
          </section>
        ))}
      </TabCard>
      <div className="flex flex-col gap-6">
        <SideCard
          id="calendar-card-title"
          icon={CalendarIcon}
          title={`Add all ${classes.length} classes to your calendar`}
          lead="We'll keep them updated if a time changes. Assignment and quiz deadlines are included."
        >
          <div className="mt-4 flex flex-col gap-3">
            {['Google Calendar', 'Apple Calendar', 'Outlook'].map((name) => (
              <AddToCalendarButton
                key={name}
                feeds={['program']}
                variant="secondary"
                className="w-full"
                addedChildren={name}
              >
                {name}
              </AddToCalendarButton>
            ))}
          </div>
          {zone && (
            <p className="mt-4 flex items-center gap-2 text-caption text-muted">
              <ClockIcon className="size-4" />
              Times shown in your time zone ({zone})
            </p>
          )}
        </SideCard>
        <div className="px-6">
          <h2 className="text-body font-semibold text-heading">Can&apos;t make a class?</h2>
          <p className="mt-3 text-caption text-muted">
            Every class is recorded. Replays are ready within 2 hours, and you can watch them as
            often as you like.
          </p>
        </div>
      </div>
    </div>
  );
}

/** The Schedule tab (MT·03). */
export function ScheduleTab() {
  return (
    <TabQuery what="your schedule" query={useSchedule}>
      {(schedule, enrolment) => (
        <ScheduleView schedule={schedule} coach={enrolment.program.coach.name} />
      )}
    </TabQuery>
  );
}
