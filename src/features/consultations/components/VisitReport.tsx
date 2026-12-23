'use client';

import type { ComponentType, ReactNode } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import {
  ArrowRightIcon,
  DocumentIcon,
  SearchIcon,
  StethoscopeIcon,
  TargetIcon,
  type IconProps,
} from '@/components/ui/icons';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { PlanItemAction } from '@/features/plan';
import {
  PLAN_AREAS,
  reportHref,
  useDownloadReport,
  useReport,
  type Report,
} from '@/features/reports';
import { formatDay } from '@/lib/dates';

import { useBookings } from '../hooks/useBookings';

/** Where a suggestion can be followed up; follow-ups and labs are arranged by the care team. */
const SUGGESTION_LINKS: Record<string, { href: string; label: string }> = {
  program: { href: '/coaching', label: 'See the program' },
  course: { href: '/courses', label: 'See the courses' },
};

const ROW_CLASSES = 'rounded-lg bg-surface px-4 py-3.5';

type SectionProps = {
  icon: ComponentType<IconProps>;
  title: string;
  /** Beside the heading, e.g. "3 of 4 in your plan". */
  aside?: ReactNode;
  children: ReactNode;
};

function Section({ icon: Icon, title, aside, children }: SectionProps) {
  return (
    <section aria-label={title}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-3 text-h3 text-heading">
          <span
            aria-hidden="true"
            className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-orange-700"
          >
            <Icon className="size-4" />
          </span>
          {title}
        </h2>
        {aside}
      </div>
      <div className="mt-3">{children}</div>
    </section>
  );
}

/** C·A1: the peach report card. */
function ReportCard({ report, shortName }: { report: Report; shortName: string }) {
  const download = useDownloadReport(report.id);

  return (
    <>
      <section
        aria-label="Your report"
        className="flex flex-col gap-5 rounded-lg bg-orange-50 p-5 @3xl:flex-row @3xl:items-center @3xl:gap-6 @3xl:p-7"
      >
        <span
          aria-hidden="true"
          className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-background text-orange-700"
        >
          <DocumentIcon className="size-6" />
        </span>
        <div className="min-w-0 flex-1">
          <Badge tone="success">Approved by {report.clinician}</Badge>
          <h2 className="mt-3 text-h3 text-heading">Your {shortName} report</h2>
          <p className="mt-1 text-body-sm text-muted">
            Signed {formatDay(report.publishedAt)} · Everything from this visit in one document.
          </p>
        </div>
        <div className="flex flex-col gap-3 @sm:flex-row">
          <Button
            variant="secondary"
            size="md"
            className="@3xl:px-6"
            isLoading={download.isPending}
            loadingLabel="Getting your report…"
            onClick={() => download.mutate()}
          >
            Download PDF
          </Button>
          <ButtonLink href={reportHref(report.id)} size="md" className="@3xl:px-6">
            Read full report
          </ButtonLink>
        </div>
      </section>
      {download.isError && (
        <Alert tone="error" title="Your report didn't download">
          Please check your connection and try again.
        </Alert>
      )}
    </>
  );
}

type PlanProps = { report: Report; shortName: string; nextVisitAt?: string };

function Plan({ report, shortName, nextVisitAt }: PlanProps) {
  const { clinician, content } = report;
  if (content.plan.length === 0) return null;
  const added = content.plan.filter((item) => item.inPlan).length;
  return (
    <Section
      icon={StethoscopeIcon}
      title={`${clinician}'s recommendations`}
      aside={
        added > 0 && (
          <p className="rounded-md bg-surface px-2.5 py-1 text-caption font-semibold text-heading">
            {added} of {content.plan.length} in your plan
          </p>
        )
      }
    >
      <ol className="flex flex-col gap-3">
        {content.plan.map((item, index) => {
          const area = PLAN_AREAS[item.area];
          return (
            <li
              key={item.title}
              className={`${ROW_CLASSES} flex flex-col gap-3 @3xl:flex-row @3xl:items-center @3xl:gap-6`}
            >
              <div className="flex min-w-0 flex-1 items-center gap-4">
                <span
                  aria-hidden="true"
                  className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-deep text-caption font-bold text-on-brand"
                >
                  {index + 1}
                </span>
                <div className="min-w-0">
                  <h3 className="flex flex-wrap items-center gap-2 text-body-lg font-semibold text-heading">
                    {item.title}
                    {area && (
                      <span className="rounded-md bg-background px-2.5 py-1 text-caption font-semibold text-muted">
                        {area.label}
                      </span>
                    )}
                  </h3>
                  {item.detail && <p className="mt-1 text-body-sm text-muted">{item.detail}</p>}
                </div>
              </div>
              <div className="pl-11 @3xl:pl-0">
                <PlanItemAction
                  reportId={report.id}
                  item={item}
                  source={`Recommended by ${clinician} · ${shortName}`}
                  nextVisitAt={nextVisitAt}
                />
              </div>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}

function Findings({ report: { content } }: { report: Report }) {
  if (content.whatWeFound.length === 0) return null;
  return (
    <Section icon={SearchIcon} title="What we found">
      <ul className="grid gap-3 @3xl:grid-cols-2">
        {content.whatWeFound.map(({ title, detail }) => (
          <li key={title} className={ROW_CLASSES}>
            <h3 className="text-body-lg font-semibold text-heading">{title}</h3>
            {detail && <p className="mt-1 text-body-sm text-muted">{detail}</p>}
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Suggestions({ report: { recommendations } }: { report: Report }) {
  if (recommendations.length === 0) return null;
  return (
    <Section icon={TargetIcon} title="Suggested next">
      <ul className="grid gap-4 @3xl:grid-cols-2">
        {recommendations.map(({ kind, title, detail }) => {
          const link = SUGGESTION_LINKS[kind];
          return (
            <li
              key={title}
              className="flex flex-col gap-4 rounded-lg border border-border p-5 @sm:flex-row @sm:items-center"
            >
              <div className="min-w-0 flex-1">
                <h3 className="text-body-lg font-semibold text-heading">{title}</h3>
                {detail && <p className="mt-1 text-body-sm text-muted">{detail}</p>}
              </div>
              {link && (
                <ButtonLink href={link.href} variant="secondary" size="sm">
                  {link.label}
                </ButtonLink>
              )}
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

function Notes({ report: { content } }: { report: Report }) {
  return (
    <section aria-label="Visit notes" className="rounded-lg bg-surface p-5">
      <h2 className="text-caption font-bold tracking-wide text-muted uppercase">Visit notes</h2>
      <p className="mt-2 text-body text-foreground">{content.summary}</p>
      {content.nextSteps.length > 0 && (
        <ul className="mt-4 flex flex-col gap-2">
          {content.nextSteps.map((step) => (
            <li key={step} className="flex gap-2 text-body text-foreground">
              <ArrowRightIcon className="mt-1 size-4 shrink-0 text-orange-700" />
              {step}
            </li>
          ))}
        </ul>
      )}
      {content.followUp && <p className="mt-4 text-body text-foreground">{content.followUp}</p>}
    </section>
  );
}

/** C·A1 under the title: the report and what's in it. */
export function VisitReport({ reportId, shortName }: { reportId: string; shortName: string }) {
  const report = useReport(reportId);
  // "Until my next visit" in Add to my plan needs one booked.
  const bookings = useBookings();
  const nextVisitAt = bookings.data?.upcoming.find((item) => item.status === 'confirmed')?.startsAt;

  if (report.isPending) {
    return (
      <SkeletonGroup label="Loading your report" className="flex flex-col gap-6">
        <Skeleton className="h-40 rounded-lg" />
        <Skeleton className="h-7 w-64 max-w-full" />
        <Skeleton className="h-20 rounded-lg" />
        <Skeleton className="h-20 rounded-lg" />
      </SkeletonGroup>
    );
  }
  if (report.isLoadingError) {
    return (
      <Alert tone="error" title="We couldn't load your report">
        Please check your connection and try again.
        <Button
          variant="secondary"
          size="sm"
          className="mt-3 flex"
          onClick={() => void report.refetch()}
        >
          Try again
        </Button>
      </Alert>
    );
  }
  return (
    <>
      <ReportCard report={report.data} shortName={shortName} />
      <Plan report={report.data} shortName={shortName} nextVisitAt={nextVisitAt} />
      <Findings report={report.data} />
      <Suggestions report={report.data} />
      <Notes report={report.data} />
    </>
  );
}
