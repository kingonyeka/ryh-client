import type { ComponentType } from 'react';

import doctorPhoto from '@/assets/marketing/about/dr-dieter.jpg';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ContentImage } from '@/components/ui/ContentImage';
import {
  BarChartIcon,
  DocumentIcon,
  PlaySquareIcon,
  VideoIcon,
  type IconProps,
} from '@/components/ui/icons';
import { ProgressBar } from '@/components/ui/ProgressBar';
import type { Enrolment, WeekTask } from '@/features/enrollment';
import { dayPhrase, formatClock, formatDay, formatTime, isEvening } from '@/lib/dates';

import { classHref, LEARN_HREFS } from '../learn-links';

const TITLE_ID = 'learn-coaching-title';
const PERCENT = 100;
const TASKS_SHOWN = 3;

const TASK_ICONS: Record<string, ComponentType<IconProps>> = {
  assignment: DocumentIcon,
  quiz: BarChartIcon,
  live: VideoIcon,
};

const TASK_TITLES: Record<string, string> = {
  assignment: 'Assignment',
  quiz: 'Quiz',
  live: 'Live class',
  lessons: 'Lessons',
};

/** "Due Sun 31 Jan", "Closes Fri 29 Jan" (L·M1). */
function taskWhen({ kind, at, detail }: WeekTask) {
  if (!at) return detail ?? '';
  return `${kind === 'quiz' ? 'Closes' : 'Due'} ${formatDay(at)}`;
}

/** "tonight · 7:00 PM ET" */
function classWhen(startsAt: string, now: Date) {
  const phrase = dayPhrase(startsAt, now);
  const day = phrase === 'today' && isEvening(new Date(startsAt)) ? 'tonight' : phrase;
  return `${day} · ${formatTime(startsAt)}`;
}

type CoachingCardProps = { enrolment: Enrolment; now: Date };

/** L·M1 / L·M2: the member's 12-week program, this week. */
export function CoachingCard({ enrolment, now }: CoachingCardProps) {
  const { progress, thisWeek } = enrolment;
  const session = thisWeek?.session && !thisWeek.session.cancelled ? thisWeek.session : null;
  const tasks = (thisWeek?.todo ?? []).filter((task) => task.kind !== 'live').slice(0, TASKS_SHOWN);
  const badge = progress.started
    ? `Coaching · Week ${progress.week} of ${progress.of}`
    : `Coaching · Starts in ${progress.startsInDays ?? 0} days`;
  const isJoinOpen = session ? Date.parse(session.joinOpensAt) <= now.getTime() : false;

  return (
    <section
      aria-labelledby={TITLE_ID}
      className="@container grid gap-8 rounded-lg bg-brand-deep p-6 lg:grid-cols-[1fr_17.5rem] lg:p-7"
    >
      <div className="flex min-w-0 gap-7">
        <div className="relative hidden h-45 w-55 shrink-0 overflow-hidden rounded-lg @3xl:block">
          <ContentImage
            src={doctorPhoto}
            alt="Dr. Dieter in navy scrubs, smiling with his arms folded"
            fill
            sizes="220px"
            className="object-cover object-top"
          />
        </div>
        <div className="min-w-0 flex-1">
          <p className="inline-block rounded-full bg-info-50 px-3 py-1 text-caption font-bold text-info-700 uppercase">
            {badge}
          </p>
          <h2 id={TITLE_ID} className="mt-3 text-h2 text-on-brand">
            {enrolment.program.title}
          </h2>
          {session && (
            <p className="mt-3 text-body text-on-brand-muted">
              Next live class {classWhen(session.startsAt, now)} · {session.title} with Dr. Dieter
            </p>
          )}
          {progress.started && (
            <div className="mt-4 flex items-center gap-4">
              <ProgressBar
                value={progress.percent}
                max={PERCENT}
                label="Program progress"
                valueText={`Week ${progress.week} of ${progress.of}`}
                className="flex-1 bg-on-brand/20"
              />
              <span className="shrink-0 text-label text-on-brand">
                Week {progress.week} of {progress.of}
              </span>
            </div>
          )}
          <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-center">
            {/* No class this week (or it was cancelled): nothing to join. */}
            {session && (
              <ButtonLink
                href={classHref(session.id)}
                variant="primary"
                size="md"
                className="md:w-46"
              >
                Join live class
              </ButtonLink>
            )}
            <ButtonLink
              href={LEARN_HREFS.coaching}
              variant="secondary"
              size="md"
              className="md:w-46"
            >
              Open coaching
            </ButtonLink>
            {session && !isJoinOpen && (
              <p className="text-caption text-on-brand-muted">
                Join opens at {formatClock(session.joinOpensAt)}
              </p>
            )}
          </div>
        </div>
      </div>
      {tasks.length > 0 && (
        <div>
          <p className="text-overline text-on-brand-muted uppercase">This week</p>
          <ul className="mt-3 flex flex-col gap-3">
            {tasks.map((task) => {
              const Icon = TASK_ICONS[task.kind] ?? PlaySquareIcon;
              return (
                <li
                  key={`${task.kind}-${task.title}`}
                  className="flex items-center gap-3 rounded-lg bg-brand-raised px-4 py-3"
                >
                  <Icon className="size-5 text-on-brand" />
                  <span className="min-w-0">
                    <span className="block text-label text-on-brand">
                      {TASK_TITLES[task.kind] ?? task.title}
                    </span>
                    <span className="block text-caption text-on-brand-muted">{taskWhen(task)}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}
