'use client';

import scaleImage from '@/assets/portal/weight-scale.png';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ContentImage } from '@/components/ui/ContentImage';
import { ArrowLeftIcon, ShieldIcon, StarIcon } from '@/components/ui/icons';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { Confetti } from '@/features/booking';
import { useRequireAccount } from '@/hooks/useRequireAccount';
import { useNow } from '@/hooks/useNow';
import { daysUntil, formatClock, formatDay } from '@/lib/dates';

import { useProgram } from '../hooks/useProgram';
import { useWeight, useWeightEntries } from '../hooks/useWeight';
import { useWeightUnit } from '../hooks/useWeightUnit';
import { loggedHeadline } from '../journey';
import { loggedHref, WEIGHT_HREF } from '../links';
import type { WeightEntry } from '../schemas';
import { formatWeight } from '../units';
import { NextUpCard, StreakCard, TotalsCard } from './LoggedCards';
import { WeightError } from './WeightStates';

function LoggedSkeleton() {
  return (
    <SkeletonGroup label="Loading your entry">
      <Skeleton tone="page" className="h-110 rounded-md" />
      <div className="mt-6 grid gap-6 md:grid-cols-3">
        <Skeleton tone="page" className="h-61 rounded-md" />
        <Skeleton tone="page" className="h-61 rounded-md" />
        <Skeleton tone="page" className="h-61 rounded-md" />
      </div>
    </SkeletonGroup>
  );
}

const RELATIVE_DAYS: Record<number, string> = { 0: 'Today · ', [-1]: 'Yesterday · ' };

/** "Today · Tue 5 Jan · 7:40 AM", "Yesterday · …", or just the day. */
function whenText(entry: WeightEntry, now: Date) {
  const lead = RELATIVE_DAYS[daysUntil(entry.takenAt, now)] ?? '';
  return `${lead}${formatDay(entry.takenAt)} · ${formatClock(entry.takenAt)}`;
}

/** WJ·04 `/progress/weight/logged?entry=`: what the new weigh-in changed, and what's next. */
export function LoggedScreen({ entryId }: { entryId: string | undefined }) {
  const account = useRequireAccount(entryId ? loggedHref(entryId) : WEIGHT_HREF);
  const isMember = Boolean(account.data);
  const summary = useWeight(isMember);
  const entries = useWeightEntries({}, isMember);
  const { checkIn } = useProgram(isMember);
  const [unit] = useWeightUnit();
  const now = useNow();

  function renderBody() {
    const failed = [summary, entries].filter((query) => query.isLoadingError);
    if (failed.length > 0) {
      return (
        <WeightError
          title="We couldn't load your entry"
          onRetry={() => failed.forEach((query) => void query.refetch())}
        />
      );
    }
    if (!summary.data || !entries.data || !now) return <LoggedSkeleton />;

    const index = entries.data.findIndex((item) => item.id === entryId);
    const entry = entries.data[index];
    if (!entry) {
      return (
        <div className="rounded-lg border border-border bg-background px-6 py-12 text-center">
          <h1 className="text-subheading text-heading">That entry isn&apos;t here any more</h1>
          <p className="mt-1 text-body text-muted">It may have been edited or deleted.</p>
          <ButtonLink href={WEIGHT_HREF} variant="secondary" size="md" className="mt-6">
            Back to my journey
          </ButtonLink>
        </div>
      );
    }
    const previous = entries.data[index + 1];

    return (
      <>
        <header className="relative overflow-hidden rounded-md bg-slate-200 px-6 pt-10 pb-12 text-center md:pt-12">
          <Confetti isAtEdges />
          <div className="relative mx-auto size-30 md:size-36">
            <ContentImage src={scaleImage} alt="" fill sizes="144px" className="object-contain" />
          </div>
          {entry.isNewLow && (
            <p className="relative mx-auto mt-3 flex w-fit items-center gap-2 rounded-sm bg-background px-3 py-1.5 text-body-sm font-semibold text-heading">
              <StarIcon className="size-4 text-primary" />
              New lowest weight
            </p>
          )}
          <h1 className="relative mt-5 text-h2 text-heading md:text-display">
            {loggedHeadline(entry, previous, unit)}
          </h1>
          <p className="relative mt-3 text-body-lg text-muted md:text-subheading md:font-normal">
            <strong className="font-bold text-heading">{formatWeight(entry.weightKg, unit)}</strong>
            <span aria-hidden="true" className="mx-3">
              ·
            </span>
            {whenText(entry, now)}
          </p>
        </header>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <TotalsCard summary={summary.data} entries={[...entries.data].reverse()} unit={unit} />
          <StreakCard weeks={summary.data.streakWeeks} />
          <NextUpCard checkIn={checkIn} />
        </div>
        <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <p className="flex items-center gap-2 text-body text-muted">
            <ShieldIcon className="size-5 text-success-500" />
            Dr. Dieter sees your trend before your follow-up.
          </p>
          <ButtonLink href={WEIGHT_HREF} variant="secondary" size="lg" className="self-start">
            <ArrowLeftIcon className="size-5" />
            Back to my journey
          </ButtonLink>
        </div>
      </>
    );
  }

  return (
    <main className="flex-1 px-6 pt-8 pb-10 md:px-8 lg:px-page">
      <div className="mx-auto w-full max-w-260">{renderBody()}</div>
    </main>
  );
}
