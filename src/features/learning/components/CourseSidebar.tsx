'use client';

import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { CheckCircleIcon, InfoIcon, ShieldIcon } from '@/components/ui/icons';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/ToastProvider';
import { formatPrice } from '@/features/checkout';
import { cn } from '@/lib/utils';

import { formatMinutes } from '../course-format';
import {
  MONTHLY_FROM_CENTS,
  thenLine,
  whatYouGet,
  type CoursePlan,
  type CoursePlans,
} from '../course-plans';
import { useDownloadCertificate } from '../hooks/useLearning';
import type { Certificate, CourseDetail } from '../schemas';
import { PlanOption } from './PlanOption';

const PERCENT = 100;
const CARD_CLASSES = 'rounded-lg border border-border bg-background p-6';
const PROGRAM_NAME = '12-Week Metabolic Reset';

function WhatYouGet({ course }: { course: CourseDetail }) {
  return (
    <div className="mt-6 border-t border-border pt-6">
      <h2 className="text-body font-bold text-heading">What you get</h2>
      <ul className="mt-4 flex flex-col gap-3">
        {whatYouGet(course).map((item) => (
          <li key={item} className="flex items-start gap-3 text-body text-foreground">
            <CheckCircleIcon className="mt-0.5 size-5 shrink-0 text-success-800" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Footnote({ text }: { text: string }) {
  return (
    <p className="mt-6 flex items-center justify-center gap-2 text-caption text-muted">
      <ShieldIcon className="size-4" />
      {text}
    </p>
  );
}

function CertificateButton({ certificate }: { certificate: Certificate }) {
  const toast = useToast();
  const download = useDownloadCertificate(certificate);
  return (
    <Button
      variant="secondary"
      isFullWidth
      isLoading={download.isPending}
      loadingLabel="Downloading your certificate…"
      className="mt-3"
      onClick={() =>
        download.mutate(undefined, {
          onError: () =>
            toast.show({
              title: "Your certificate didn't download",
              description: 'Please check your connection and try again.',
            }),
        })
      }
    >
      Download certificate
    </Button>
  );
}

type OwnedCardProps = {
  course: CourseDetail;
  /** The lesson player, at the lesson to start or carry on with. */
  lessonHref: string | undefined;
};

/** BC·04, and a course they bought: how far they are, and the way in. */
function OwnedCard({ course, lessonHref }: OwnedCardProps) {
  const { access, progress, certificate } = course;
  const isProgram = access.source === 'program';
  const done = progress?.completedLessons ?? 0;
  return (
    <aside aria-label="Your access" className={CARD_CLASSES}>
      <div className="flex items-center gap-4 rounded-md bg-surface p-4">
        <CheckCircleIcon className="size-6 shrink-0 text-heading" />
        <div className="min-w-0">
          <p className="text-title text-heading">
            {isProgram ? 'Included with your program' : 'This course is yours'}
          </p>
          <p className="mt-1 text-caption text-foreground">
            {isProgram
              ? `Part of your ${PROGRAM_NAME}. Nothing to pay.`
              : 'Lifetime access, on phone and computer.'}
          </p>
        </div>
      </div>
      {progress && done > 0 && (
        <div className="mt-6">
          <ProgressBar
            value={progress.percent}
            max={PERCENT}
            label="Course progress"
            valueText={`${progress.completedLessons} of ${progress.totalLessons} lessons`}
          />
          <p className="mt-2 text-caption text-muted">
            {progress.percent}% · {progress.completedLessons} of {progress.totalLessons} lessons
            {progress.minutesLeft ? ` · ${formatMinutes(progress.minutesLeft)} left` : ''}
          </p>
        </div>
      )}
      {lessonHref && (
        <ButtonLink href={lessonHref} isFullWidth className="mt-4">
          {progress?.finished ? 'Watch again' : done > 0 ? 'Continue course' : 'Start course'}
        </ButtonLink>
      )}
      {certificate && <CertificateButton certificate={certificate} />}
      <WhatYouGet course={course} />
      {isProgram && <Footnote text="Comes with your program membership" />}
    </aside>
  );
}

type BuyCardProps = {
  course: CourseDetail;
  /** Undefined while the price loads; null when the course isn't on sale. */
  plans: CoursePlans | null | undefined;
  /** The number of payments picked. */
  installments: number;
  onPick: (installments: number) => void;
  /** Where Buy goes, with the plan. */
  buyHref: string;
  today: Date | undefined;
};

/** BC·01–03: the price, how to pay it, and Buy. */
function BuyCard({ course, plans, installments, onPick, buyHref, today }: BuyCardProps) {
  if (plans === undefined) {
    return (
      <SkeletonGroup label="Loading the price" className={CARD_CLASSES}>
        <Skeleton className="h-12 w-40" />
        <Skeleton className="mt-6 h-5 w-44 rounded-sm" />
        <Skeleton className="mt-4 h-18 w-full" />
        <Skeleton className="mt-4 h-18 w-full" />
        <Skeleton className="mt-4 h-12 w-full" />
      </SkeletonGroup>
    );
  }
  if (plans === null) {
    return (
      <aside aria-label="Price" className={CARD_CLASSES}>
        <p className="text-title text-heading">This course isn&apos;t on sale right now</p>
        <p className="mt-2 text-body text-muted">Please check back soon, or contact us.</p>
        <WhatYouGet course={course} />
      </aside>
    );
  }

  const { currency, full, monthly } = plans;
  const chosen: CoursePlan = (installments > 1 && monthly) || full;
  const isMonthly = chosen.installments > 1;
  const money = (cents: number) => formatPrice(cents, currency);
  const options = monthly ? [full, monthly] : [];

  return (
    <aside aria-label="Price" className={CARD_CLASSES}>
      <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="text-display text-heading">{money(chosen.amount)}</span>
        <span className="text-body text-muted">
          {currency} {isMonthly ? `a month · ${chosen.installments} payments` : '· one payment'}
        </span>
      </p>
      {options.length > 0 ? (
        <fieldset className="mt-6">
          <legend className="text-body font-bold text-heading">How do you want to pay?</legend>
          <div className="mt-4 flex flex-col gap-4">
            {options.map((plan) => (
              <PlanOption
                key={plan.installments}
                plan={plan}
                currency={currency}
                isChecked={plan.installments === chosen.installments}
                onPick={() => onPick(plan.installments)}
              />
            ))}
          </div>
        </fieldset>
      ) : (
        plans.isMonthlyTooLow && (
          <p className="mt-6 flex items-start gap-3 rounded-md bg-surface p-4 text-caption text-foreground">
            <InfoIcon className="mt-0.5 size-4 shrink-0" />
            Monthly payments are offered on courses of {money(MONTHLY_FROM_CENTS)} and up.
          </p>
        )
      )}
      <ButtonLink href={buyHref} isFullWidth className="mt-4">
        {isMonthly ? `Buy · ${money(chosen.amount)} today` : `Buy for ${money(chosen.amount)}`}
      </ButtonLink>
      {isMonthly && today && (
        <p className="mt-6 text-caption text-foreground">
          {thenLine(chosen, currency, today)} You keep full access while you pay.
        </p>
      )}
      <p
        className={cn(
          'flex items-start gap-3 text-caption text-muted',
          isMonthly ? 'mt-4' : 'mt-6',
        )}
      >
        <InfoIcon className="mt-0.5 size-4 shrink-0" />
        You&apos;ll see the price in your local currency at checkout where available.
      </p>
      <WhatYouGet course={course} />
      <Footnote text="Secure payment by Stripe" />
    </aside>
  );
}

type CourseSidebarProps = Omit<BuyCardProps, 'course'> & {
  course: CourseDetail;
  lessonHref: string | undefined;
};

/** The course page's side card: Buy (BC·01–03), or the way in once it's theirs (BC·04). */
export function CourseSidebar({ course, lessonHref, ...buy }: CourseSidebarProps) {
  if (course.access.hasAccess) return <OwnedCard course={course} lessonHref={lessonHref} />;
  return <BuyCard course={course} {...buy} />;
}
