'use client';

import { ButtonLink } from '@/components/ui/ButtonLink';
import {
  ClockIcon,
  DocumentIcon,
  LockIcon,
  PlayCircleIcon,
  VideoIcon,
} from '@/components/ui/icons';
import { AddToCalendarButton } from '@/features/consultations';
import { useReplays, type Enrolment, type Replay, type ReplayList } from '@/features/enrollment';
import { formatDay, formatTime } from '@/lib/dates';

import { HOW_REPLAYS } from '../../content';
import { byMonth, formatMinutes, secondsToMinutes } from '../../format';
import { COACHING_HREFS, LATER_PAGES } from '../../links';
import { EmptyTab, StartsSoonCard } from '../shared/EmptyTab';
import { FactRows, LaterAction, Pill, SectionLabel } from '../shared/parts';
import { ReplayImage } from '../shared/ReplayImage';
import { SideCard, TabCard, TAB_GRID } from '../shared/TabLayout';
import { TabQuery } from '../shared/TabQuery';

const HOUR_MS = 3_600_000;
const BUTTON = 'md:w-46';
const TONIGHT = new Set(['today', 'joinable', 'live']);
const SPEEDS = '1× · 1.25× · 1.5× · 2×';

function WatchMark({ replay }: { replay: Replay }) {
  if (replay.watched === 'watched') return <Pill tone="success">Watched</Pill>;
  if (replay.watched === 'in_progress') {
    const total = replay.replay.durationSeconds;
    return (
      <Pill tone="info">
        Watched {secondsToMinutes(replay.positionSeconds)}
        {total ? ` of ${formatMinutes(secondsToMinutes(total))}` : ' min'}
      </Pill>
    );
  }
  return <Pill tone="neutral">Not watched</Pill>;
}

const WATCH_LABELS: Record<string, string> = {
  watched: 'Watch again',
  in_progress: 'Resume',
  not_watched: 'Watch replay',
};

function ReplayRow({ replay }: { replay: Replay }) {
  const extras = [replay.hasSlides && 'slides', replay.hasTranscript && 'transcript'].filter(
    Boolean,
  );
  const length = replay.replay.durationSeconds
    ? formatMinutes(secondsToMinutes(replay.replay.durationSeconds))
    : undefined;
  const name = replay.week === 0 ? replay.title : `Week ${replay.week} · ${replay.title}`;

  return (
    <li className="flex flex-col gap-3 px-3 py-4 md:flex-row md:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <span className="relative h-18 w-30 shrink-0 overflow-hidden rounded-md">
          <ReplayImage url={replay.replay.thumbnailUrl} sizes="120px" />
        </span>
        <div className="min-w-0">
          <h4 className="text-body font-semibold text-heading">{name}</h4>
          <p className="mt-1 text-caption text-muted">
            {[
              length,
              formatDay(replay.startsAt),
              extras.length ? `${extras.join(' and ')} included` : undefined,
            ]
              .filter(Boolean)
              .join(' · ')}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3 md:justify-end">
        {replay.replay.ready ? (
          <>
            <WatchMark replay={replay} />
            <LaterAction
              href={LATER_PAGES.replay?.(replay.id)}
              variant="secondary"
              className={BUTTON}
            >
              {WATCH_LABELS[replay.watched] ?? 'Watch replay'}
            </LaterAction>
          </>
        ) : (
          <Pill tone="neutral">Replay on its way</Pill>
        )}
      </div>
    </li>
  );
}

/** Tonight's class, still to happen: its replay comes about 2 hours after it ends. */
function NextClass({ replay, readyHours }: { replay: Replay; readyHours: number }) {
  const readyAt = new Date(Date.parse(replay.endsAt) + readyHours * HOUR_MS).toISOString();
  const isTonight = TONIGHT.has(replay.state);
  return (
    <div className="mt-3 flex flex-col gap-3 rounded-lg border border-dashed border-border-field p-3 md:flex-row md:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <span
          aria-hidden="true"
          className="flex h-18 w-30 shrink-0 items-center justify-center rounded-md bg-surface text-muted"
        >
          <ClockIcon className="size-6" />
        </span>
        <div className="min-w-0">
          <h4 className="text-body font-semibold text-heading">
            Week {replay.week} · {replay.title}
          </h4>
          <p className="mt-1 text-caption text-muted">
            Live {isTonight ? 'tonight' : formatDay(replay.startsAt)} at{' '}
            {formatTime(replay.startsAt)} · replay ready by about {formatTime(readyAt)}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3 md:justify-end">
        <Pill tone="warning">{isTonight ? 'Live tonight' : 'Coming up'}</Pill>
        <LaterAction href={LATER_PAGES.liveClass?.(replay.id)} className={BUTTON}>
          Join live class
        </LaterAction>
      </div>
    </div>
  );
}

function WatchingCard({ list }: { list: ReplayList }) {
  const { stats } = list;
  return (
    <SideCard
      id="replays-side-title"
      icon={PlayCircleIcon}
      title="Questions after watching?"
      lead="Bring them to the next live class: Dr. Dieter starts each one with your questions."
    >
      <LaterAction href={LATER_PAGES.cohortChat} variant="secondary" className="mt-4 w-full">
        Open cohort chat
      </LaterAction>
      <div className="mt-2">
        <FactRows
          rows={[
            ['Replays watched', `${stats.watched} of ${stats.available}`],
            ['Total watch time', formatMinutes(secondsToMinutes(stats.watchedSeconds))],
            ['Speed options', SPEEDS],
          ]}
        />
      </div>
    </SideCard>
  );
}

function ReplaysView({ list, enrolment }: { list: ReplayList; enrolment: Enrolment }) {
  const ahead = list.replays.filter(({ state }) => state === 'upcoming' || TONIGHT.has(state));
  const held = list.replays.filter(({ state }) => state === 'ended');
  const lead = `Every live class is recorded · replays are ready within ${list.readyWithinHours} hours · watch at your own pace`;

  if (held.length === 0 && ahead.length === 0) {
    const firstClass = enrolment.weeks.find(({ week }) => week === 1);
    const readyAt =
      firstClass?.classAt &&
      new Date(
        Date.parse(firstClass.classAt) + (1 + list.readyWithinHours) * HOUR_MS,
      ).toISOString();
    return (
      <div className={TAB_GRID}>
        <TabCard id="replays-title" title="Class replays" lead={lead}>
          <EmptyTab
            icon={PlayCircleIcon}
            title="No replays yet"
            lead={`Every live class is recorded. Your first replay will appear here about ${list.readyWithinHours} hours after Week 1 ends${firstClass?.classAt ? ` on ${formatDay(firstClass.classAt)}` : ''}.`}
            actions={
              <>
                <AddToCalendarButton feeds={['program']} variant="primary">
                  Add classes to calendar
                </AddToCalendarButton>
                <ButtonLink href={COACHING_HREFS.schedule} variant="secondary" size="md">
                  View schedule
                </ButtonLink>
              </>
            }
            steps={[
              { icon: VideoIcon, ...HOW_REPLAYS[0] },
              { icon: DocumentIcon, ...HOW_REPLAYS[1] },
              { icon: LockIcon, ...HOW_REPLAYS[2] },
            ]}
          />
        </TabCard>
        <StartsSoonCard
          enrolment={enrolment}
          first={
            readyAt
              ? ['First replay ready', `${formatDay(readyAt)} · ~${formatTime(readyAt)}`]
              : undefined
          }
        />
      </div>
    );
  }

  return (
    <div className={TAB_GRID}>
      <TabCard id="replays-title" title="Class replays" lead={lead}>
        {ahead.map((replay) => (
          <section key={replay.id} aria-label="Next class" className="mt-6">
            <SectionLabel>{TONIGHT.has(replay.state) ? 'Tonight' : 'Next'}</SectionLabel>
            <NextClass replay={replay} readyHours={list.readyWithinHours} />
          </section>
        ))}
        {byMonth(held, (replay) => replay.startsAt).map(({ month, items }) => (
          <section key={month} aria-label={month} className="mt-6">
            <SectionLabel>{month}</SectionLabel>
            <ol className="mt-3 divide-y divide-border border-t border-border">
              {items.map((replay) => (
                <ReplayRow key={replay.id} replay={replay} />
              ))}
            </ol>
          </section>
        ))}
        <p className="mt-4 flex items-center gap-3 rounded-md bg-surface p-4 text-caption text-muted">
          <LockIcon className="size-4 shrink-0" />
          Replays are private to your cohort and stay available for 12 months after the program
          ends.
        </p>
      </TabCard>
      <WatchingCard list={list} />
    </div>
  );
}

/** The Replays tab (MT·16, MT·17 before the first class). */
export function ReplaysTab() {
  return (
    <TabQuery what="your replays" query={useReplays}>
      {(list, enrolment) => <ReplaysView list={list} enrolment={enrolment} />}
    </TabQuery>
  );
}
