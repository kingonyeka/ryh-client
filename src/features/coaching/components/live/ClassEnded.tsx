'use client';

import { useState, type ComponentType, type ReactNode } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import {
  BarChartIcon,
  CheckCircleIcon,
  DocumentIcon,
  PlayCircleIcon,
  StarIcon,
  type IconProps,
} from '@/components/ui/icons';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { HelpLink } from '@/features/checkout';
import { getErrorCode } from '@/lib/api-client';
import { formatDay, formatTime } from '@/lib/dates';
import { cn } from '@/lib/utils';

import { formatMinutes } from '../../format';
import { useClassLobby, useRateClass } from '../../hooks/useClass';
import { useCoaching } from '../../hooks/useCoaching';
import { assignmentHref, COACHING_HREFS, quizHref } from '../../links';
import { PlayerBar } from '../shared/PlayerBar';

const STARS = [1, 2, 3, 4, 5] as const;
const NOT_ATTENDED = 'not_attended';

type TaskProps = {
  icon: ComponentType<IconProps>;
  tone: string;
  title: string;
  detail: string;
  action?: ReactNode;
};

function Task({ icon: Icon, tone, title, detail, action }: TaskProps) {
  return (
    <li className="flex flex-col gap-3 rounded-lg border border-border p-4 sm:flex-row sm:items-center">
      <span
        aria-hidden="true"
        className={cn('flex size-10 shrink-0 items-center justify-center rounded-md', tone)}
      >
        <Icon className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="text-body font-semibold text-heading">{title}</h3>
        <p className="mt-1 text-caption text-muted">{detail}</p>
      </div>
      {action}
    </li>
  );
}

/** "How useful was tonight's class?": five stars, saved as soon as one is picked. */
function RateClass({ sessionId, saved }: { sessionId: string; saved: number | null }) {
  const rate = useRateClass(sessionId);
  const [rating, setRating] = useState(saved ?? 0);
  return (
    <fieldset className="rounded-lg bg-surface p-4">
      <legend className="float-left w-full text-body font-semibold text-heading">
        How useful was tonight&apos;s class?
      </legend>
      <div className="clear-both flex gap-1 pt-3">
        {STARS.map((star) => (
          <label
            key={star}
            className="press rounded-sm has-focus-visible:outline-2 has-focus-visible:outline-focus"
          >
            <input
              type="radio"
              name="class-rating"
              value={star}
              checked={rating === star}
              onChange={() => {
                setRating(star);
                rate.mutate(star);
              }}
              className="sr-only"
            />
            <StarIcon
              className={cn('size-7', star <= rating ? 'text-accent' : 'text-muted')}
              fill={star <= rating ? 'currentColor' : 'none'}
            />
            <span className="sr-only">
              {star} {star === 1 ? 'star' : 'stars'}
            </span>
          </label>
        ))}
      </div>
      {rate.isSuccess && (
        <p role="status" className="mt-2 text-caption text-success-strong">
          Thanks: your rating helps Dr. Dieter shape the next class.
        </p>
      )}
      {rate.isError && (
        <p role="alert" className="mt-2 text-caption text-error-strong">
          {getErrorCode(rate.error) === NOT_ATTENDED
            ? 'Join the class before rating it.'
            : "We couldn't save your rating. Please try again."}
        </p>
      )}
    </fieldset>
  );
}

/** MT·07: after the class, what's left this week, and a rating. */
export function ClassEnded({ sessionId }: { sessionId: string }) {
  const coaching = useCoaching();
  const lobby = useClassLobby(sessionId, Boolean(coaching.enrolmentId));
  const enrolment = coaching.enrolment.data;
  const data = lobby.data;
  const week = enrolment?.weeks.find((item) => item.week === data?.week);
  const stats = enrolment?.stats;

  function content() {
    if (lobby.isLoadingError) {
      return (
        <Alert tone="error" title="We couldn't load the class">
          Please check your connection and try again.
          <Button
            variant="secondary"
            size="md"
            className="mt-3 flex"
            onClick={() => void lobby.refetch()}
          >
            Try again
          </Button>
        </Alert>
      );
    }
    if (!data) {
      return (
        <SkeletonGroup label="Loading">
          <Skeleton className="size-14" />
          <Skeleton className="mt-6 h-12 w-3/4" />
          <Skeleton className="mt-8 h-60 w-full" />
        </SkeletonGroup>
      );
    }
    const firstName = coaching.account.data?.firstName;
    return (
      <>
        <span
          aria-hidden="true"
          className="flex size-14 items-center justify-center rounded-lg bg-success-subtle text-success-strong"
        >
          <CheckCircleIcon className="size-6" />
        </span>
        <h1 className="mt-6 text-h1-mobile text-heading md:text-h1">
          Thanks for joining{firstName ? `, ${firstName}` : ''}
        </h1>
        <p className="mt-3 text-body-lg text-muted">
          {[
            `Week ${data.week} · ${data.title}`,
            formatMinutes(data.minutes),
            stats
              ? `You attended ${stats.classesAttended} of ${Math.max(stats.classesHeld, stats.classesAttended)} classes so far.`
              : undefined,
          ]
            .filter(Boolean)
            .join(' · ')}
        </p>
        <h2 className="mt-8 text-overline text-muted uppercase">Finish week {data.week}</h2>
        <ul className="mt-3 flex flex-col gap-3">
          {week?.assignment && (
            <Task
              icon={DocumentIcon}
              tone="bg-accent-subtle text-accent"
              title={`Assignment: ${week.assignment.title}`}
              detail={
                week.assignment.dueAt
                  ? `Due ${formatDay(week.assignment.dueAt)} · ${formatTime(week.assignment.dueAt)}`
                  : 'Opens after the class'
              }
              action={
                <ButtonLink href={assignmentHref(data.week)} variant="secondary" size="sm">
                  {week.assignment.status === 'submitted' || week.assignment.status === 'reviewed'
                    ? 'View assignment'
                    : 'Start assignment'}
                </ButtonLink>
              }
            />
          )}
          {week?.quiz && (
            <Task
              icon={BarChartIcon}
              tone="bg-info-subtle text-info-strong"
              title={`Quiz: ${week.quiz.title}`}
              detail={[
                '5 questions · about 4 min',
                week.quiz.closesAt && `closes ${formatDay(week.quiz.closesAt)}`,
              ]
                .filter(Boolean)
                .join(' · ')}
              action={
                <ButtonLink href={quizHref(data.week)} variant="secondary" size="sm">
                  Take quiz
                </ButtonLink>
              }
            />
          )}
          <Task
            icon={PlayCircleIcon}
            tone="bg-success-subtle text-success-strong"
            title="Replay of tonight's class"
            detail="Ready in about 2 hours. We'll email you."
          />
        </ul>
        <div className="mt-6">
          <RateClass sessionId={sessionId} saved={data.you.rating} />
        </div>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href={COACHING_HREFS.overview} variant="primary" size="md">
            Back to coaching
          </ButtonLink>
          <ButtonLink href="/home" variant="secondary" size="md">
            Go to dashboard
          </ButtonLink>
        </div>
      </>
    );
  }

  return (
    <>
      <PlayerBar
        title={data ? `Week ${data.week} live class` : 'Live class'}
        subtitle={data?.programTitle ?? 'Coaching'}
        action={<HelpLink className="flex" />}
      />
      <main className="flex-1 px-6 py-10 md:py-14">
        <div className="mx-auto max-w-180 rounded-lg border border-border bg-background p-6 md:p-10">
          {content()}
        </div>
      </main>
    </>
  );
}
