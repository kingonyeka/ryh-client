import { GoalReadiness, measurementsOf, type LatestAssessment } from '@/features/assessment';
import { formatDate, formatDayWithYear } from '@/lib/dates';

import type { Report } from '../schemas';
import { ProfileCard } from './ProfileCard';
import {
  ApprovedBand,
  CARD_CLASSES,
  Eyebrow,
  Findings,
  Measurements,
  PlanRows,
  Prose,
  Steps,
} from './ReportParts';

type PartHeadingProps = { part: string; title: string; detail: string };

function PartHeading({ part, title, detail }: PartHeadingProps) {
  return (
    <div className="mt-6">
      <p className="text-overline text-orange-700 uppercase">{part}</p>
      <h2 className="mt-2 text-h2 text-heading">{title}</h2>
      <p className="mt-2 text-body-md text-muted">{detail}</p>
    </div>
  );
}

type FullReportProps = { report: Report; assessment: LatestAssessment };

/** RP·04: the assessment and the consultation that went through it, in one report. */
export function FullReport({ report, assessment: latest }: FullReportProps) {
  const { content, clinician, visitName, visitDate } = report;
  const { profile, assessment } = latest;
  const measurements = measurementsOf(latest);
  const answeredOn = assessment.submittedAt ? ` on ${formatDate(assessment.submittedAt)}` : '';

  return (
    <div className="mt-6 flex flex-col gap-6">
      <h1 className="sr-only">Full health report</h1>
      <ApprovedBand report={report} />

      <PartHeading
        part="Part 1 · Your assessment"
        title="Your Metabolic-Weight Profile"
        detail={`From your answers${answeredOn} and your consultation.`}
      />
      <ProfileCard profile={profile} isReviewed />
      <GoalReadiness primaryGoal={profile.primaryGoal} readiness={profile.readiness} />

      <PartHeading
        part="Part 2 · Your consultation"
        title={`What ${clinician} found`}
        detail={`${visitName} · ${formatDayWithYear(visitDate)} · Video call`}
      />
      <div className={measurements.length > 0 ? 'grid gap-6 lg:grid-cols-2' : undefined}>
        <section aria-label="Summary" className={CARD_CLASSES}>
          <Eyebrow>Summary</Eyebrow>
          <Prose text={content.summary} className="mt-3" />
        </section>
        {measurements.length > 0 && (
          <section aria-label="Your measurements" className={CARD_CLASSES}>
            <Eyebrow>Your measurements</Eyebrow>
            <div className="mt-1">
              <Measurements rows={measurements} />
            </div>
          </section>
        )}
      </div>
      {content.whatWeFound.length > 0 && (
        <section aria-label="What we found" className={CARD_CLASSES}>
          <Eyebrow>What we found</Eyebrow>
          <div className="mt-4">
            <Findings findings={content.whatWeFound} />
          </div>
        </section>
      )}
      {content.plan.length > 0 && (
        <section aria-labelledby="plan-title" className={CARD_CLASSES}>
          <div className="flex items-end justify-between gap-4 border-b border-border pb-4">
            <div>
              <Eyebrow>Recommendations</Eyebrow>
              <h3 id="plan-title" className="mt-1 text-subheading text-heading">
                {clinician}&apos;s recommendations for you
              </h3>
            </div>
            <p className="hidden rounded-full bg-surface px-2.5 py-1 text-caption font-semibold text-heading md:block">
              {content.plan.length === 1
                ? '1 recommendation'
                : `${content.plan.length} recommendations`}
            </p>
          </div>
          <PlanRows plan={content.plan} />
        </section>
      )}
      {(content.nextSteps.length > 0 || content.followUp) && (
        <section aria-label="Your next steps" className={CARD_CLASSES}>
          <Eyebrow>Your next steps</Eyebrow>
          <div className="mt-4 flex flex-col gap-4">
            {content.nextSteps.length > 0 && <Steps steps={content.nextSteps} />}
            {content.followUp && (
              <p className="text-body-md text-foreground">
                <strong className="font-semibold text-heading">Follow-up:</strong>{' '}
                {content.followUp}
              </p>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
