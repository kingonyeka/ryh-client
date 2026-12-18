import Link from 'next/link';

import doctorPhoto from '@/assets/marketing/about/dr-dieter.jpg';
import { Badge } from '@/components/ui/Badge';
import { ContentImage } from '@/components/ui/ContentImage';
import { DocumentIcon, PlayCircleIcon } from '@/components/ui/icons';
import type { Enrolment, ProgramFile } from '@/features/enrollment';
import { formatDayAndMonth } from '@/lib/dates';
import { cn } from '@/lib/utils';

import { formatMinutes, secondsToMinutes } from '../../format';
import { LATER_PAGES } from '../../links';
import { Card, LaterAction } from '../shared/parts';
import { ReplayImage } from '../shared/ReplayImage';

// The classmates' circles take turns through these (MT·02 "Your cohort").
const CIRCLES = [
  'bg-orange-100 text-orange-800',
  'bg-info-subtle text-info-strong',
  'bg-success-subtle text-success-strong',
  'bg-warning-subtle text-warning-strong',
  'bg-navy-100 text-heading',
] as const;
const PDF = 'application/pdf';
const BYTES_PER_MB = 1_000_000;

/** "Your cohort" (MT·02): the coach, everyone's initials and the cohort chat. */
export function YourCohort({ enrolment }: { enrolment: Enrolment }) {
  const { cohort, members, program } = enrolment;
  const you = members.find((member) => member.you);
  const others = members.length - (you ? 1 : 0);

  return (
    <Card labelledBy="your-cohort-title">
      <div className="flex items-center justify-between gap-3">
        <h2 id="your-cohort-title" className="text-h3 text-heading">
          Your cohort
        </h2>
        <Badge tone="neutral" className="rounded-full px-2 py-1">
          {cohort.members} of {cohort.capacity} places
        </Badge>
      </div>
      <div className="mt-4 flex items-center gap-3 rounded-md bg-surface p-3">
        <span className="relative size-10 shrink-0 overflow-hidden rounded-full bg-orange-600">
          <ContentImage
            src={doctorPhoto}
            alt=""
            fill
            sizes="40px"
            className="object-cover object-top"
          />
        </span>
        <div>
          <p className="text-body font-semibold text-heading">{program.coach.name}</p>
          <p className="text-caption text-muted">{program.coach.title} · your coach</p>
        </div>
      </div>
      <ul className="mt-4 flex flex-wrap gap-2">
        {members.map((member, index) => (
          <li
            key={`${member.initials}-${String(index)}`}
            title={member.name}
            className={cn(
              'flex size-10 items-center justify-center rounded-full text-caption font-semibold',
              CIRCLES[index % CIRCLES.length],
              member.you && 'ring-2 ring-primary',
            )}
          >
            <span aria-hidden="true">{member.initials}</span>
            <span className="sr-only">{member.you ? `${member.name} (you)` : member.name}</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-caption text-muted">
        {you ? `You (${you.initials}) and ${others} classmates.` : `${members.length} members.`}{' '}
        Cohorts are capped at {cohort.capacity} so everyone gets time with {program.coach.name}.
      </p>
      <LaterAction href={LATER_PAGES.cohortChat} variant="secondary" className="mt-4">
        Open cohort chat
      </LaterAction>
    </Card>
  );
}

/** "Replays" (MT·02): the two latest classes ready to watch. */
export function ReplaysCard({ replays }: { replays: Enrolment['replays'] }) {
  return (
    <Card labelledBy="overview-replays-title">
      <h2 id="overview-replays-title" className="text-h3 text-heading">
        Replays
      </h2>
      <ul className="mt-4 flex flex-col gap-4">
        {replays.map((replay) => {
          const title = `Week ${replay.week} · ${replay.title}`;
          const href = LATER_PAGES.replay?.(replay.sessionId);
          const length = replay.durationSeconds
            ? `${formatMinutes(secondsToMinutes(replay.durationSeconds))} · `
            : '';
          return (
            <li key={replay.sessionId} className="flex items-center gap-4">
              <span className="relative h-14 w-22 shrink-0 overflow-hidden rounded-md">
                <ReplayImage url={replay.thumbnailUrl} sizes="88px" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-body font-semibold text-heading">{title}</p>
                <p className="mt-1 text-caption text-muted">
                  {length}
                  {formatDayAndMonth(replay.startsAt)}
                </p>
              </div>
              {href ? (
                <Link
                  href={href}
                  aria-label={`Watch replay: ${title}`}
                  className="press rounded-full text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                >
                  <PlayCircleIcon className="size-6" />
                </Link>
              ) : (
                <span className="text-accent opacity-60">
                  <PlayCircleIcon className="size-6" />
                  <span className="sr-only">Watch replay: coming soon</span>
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

/** "Slides · PDF · 2.1 MB" */
function fileLine(file: ProgramFile) {
  const kind = file.contentType === PDF ? 'PDF' : (file.name.split('.').pop()?.toUpperCase() ?? '');
  const size = `${(file.bytes / BYTES_PER_MB).toFixed(1)} MB`;
  return [file.name.replace(/\.[^.]+$/, ''), kind, size].filter(Boolean).join(' · ');
}

/** "Week 3 resources" (MT·02): this week's files. */
export function WeekResources({ week, files }: { week: number; files: readonly ProgramFile[] }) {
  return (
    <Card labelledBy="week-resources-title">
      <h2 id="week-resources-title" className="text-h3 text-heading">
        Week {week} resources
      </h2>
      <ul className="mt-4 flex flex-col gap-3">
        {files.map((file) => (
          <li key={file.id}>
            <a
              href={file.url}
              download={file.name}
              className="flex press items-center gap-3 rounded-md bg-surface px-4 py-3 text-body-sm text-heading hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              <DocumentIcon className="size-5 text-muted" />
              {fileLine(file)}
              <span className="sr-only"> (download)</span>
            </a>
          </li>
        ))}
      </ul>
    </Card>
  );
}
