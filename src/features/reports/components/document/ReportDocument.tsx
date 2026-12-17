'use client';

import type { ReactNode } from 'react';

import { measurementsOf, type LatestAssessment } from '@/features/assessment';
import { formatPrice } from '@/features/checkout';
import { AskQuestion } from '@/features/messages';
import { useNow } from '@/hooks/useNow';
import type { Account } from '@/lib/auth';
import { daysUntil, formatDate, formatDay } from '@/lib/dates';

import { useNextStep } from '../../hooks/useNextStep';
import type { ReportFile } from '../../hooks/useReportFile';
import { useConsultationReport } from '../../hooks/useReportPages';
import { nextStepText, type NextStep } from '../../next-step';
import { questionAboutReport } from '../../questions';
import type { Report } from '../../schemas';
import { ApprovedBand, DISCLAIMER, Findings, PlanRows, Prose, Steps } from '../ReportParts';
import { ReportError, ReportNotFound } from '../ReportStates';
import { DocumentFrame } from './DocumentFrame';
import { DocumentSkeleton } from './DocumentSkeleton';
import { DocumentView } from './DocumentView';
import { answerRows, DriversTable, ResultBox } from './ProfileSections';
import { SheetSection, SheetTable, SheetTitle } from './Sheet';
import { AboutReport, NextStepCard, PANEL_CARD_CLASSES } from './SidePanel';

type Part = { title: string; content: ReactNode };
type ReportPagesInput = {
  report: Report;
  assessment?: LatestAssessment;
  account: Account;
  step?: NextStep;
};

function PartLabel({ children }: { children: ReactNode }) {
  return <p className="text-overline text-orange-700 uppercase">{children}</p>;
}

/** The document's numbered parts by page, leaving out whatever the report doesn't have. */
function partsOf({ report, assessment, step }: ReportPagesInput) {
  const { content, clinician } = report;
  const { plan, whatWeFound, nextSteps, followUp, summary } = content;
  const measurements = assessment ? measurementsOf(assessment) : [];
  const answers = assessment ? answerRows(assessment.profile) : [];

  const profile: Part[] = assessment
    ? [
        { title: 'Your result', content: <ResultBox profile={assessment.profile} /> },
        {
          title: 'What stands out',
          content: <DriversTable profile={assessment.profile} isReviewed />,
        },
      ]
    : [];
  const consultation: Part[] = [
    { title: 'Summary', content: <Prose text={summary} /> },
    ...(whatWeFound.length > 0
      ? [{ title: 'What we found', content: <Findings findings={whatWeFound} /> }]
      : []),
    ...(measurements.length > 0
      ? [{ title: 'Your measurements', content: <SheetTable rows={measurements} /> }]
      : []),
    ...(plan.length > 0
      ? [{ title: `${clinician}'s recommendations`, content: <PlanRows plan={plan} /> }]
      : []),
  ];
  const last: Part[] = [
    ...(nextSteps.length > 0
      ? [{ title: 'Small steps to start with', content: <Steps steps={nextSteps} /> }]
      : []),
    ...(followUp ? [{ title: 'Follow-up', content: <Prose text={followUp} /> }] : []),
    ...(step
      ? [
          {
            title: 'Your next step',
            content: (
              <div className="rounded-lg bg-orange-50 p-5">
                <h3 className="text-body-md font-semibold text-heading">
                  {clinician} recommends the {step.offer}
                </h3>
                <p className="mt-1 text-body-compact text-foreground">{nextStepText(step)}</p>
              </div>
            ),
          },
        ]
      : []),
    ...(answers.length > 0
      ? [{ title: 'Your answers', content: <SheetTable rows={answers} /> }]
      : []),
  ];
  return { profile, consultation, last };
}

function reportPages(input: ReportPagesInput) {
  const { report, assessment, account } = input;
  const { profile, consultation, last } = partsOf(input);
  const { visitName, visitDate, clinician, publishedAt } = report;
  const age = assessment?.profile.measurements?.age;
  const submittedAt = assessment?.assessment.submittedAt;

  // Numbered through the whole document.
  const order = [...profile, ...consultation, ...last];
  const numbered = (parts: Part[]) =>
    parts.map((part) => (
      <SheetSection key={part.title} number={order.indexOf(part) + 1} title={part.title}>
        {part.content}
      </SheetSection>
    ));

  const front = (
    <>
      <SheetTitle
        title={assessment ? 'Your full health report' : 'Your consultation report'}
        intro={
          assessment
            ? `Your assessment and your consultation with ${clinician}, in one place.`
            : `A plain-language summary of your ${visitName}.`
        }
        meta={[
          { label: 'Patient', value: account.fullName },
          ...(age ? [{ label: 'Age', value: String(age) }] : []),
          { label: 'Date', value: formatDate(visitDate) },
          { label: 'Consultation', value: 'Video call' },
        ]}
      />
      <ApprovedBand report={report} />
    </>
  );
  const foot = (
    <>
      <div className="flex items-end justify-between gap-4 border-t border-border pt-6">
        <div>
          <p className="text-label font-semibold text-heading">
            Reviewed &amp; approved by {clinician}
          </p>
          <p className="text-caption text-muted">
            Lead Physician, Metabolic Health · {formatDate(publishedAt)}
          </p>
        </div>
        <p className="text-h3 whitespace-nowrap text-heading">{clinician}</p>
      </div>
      <p className="text-caption text-muted">{DISCLAIMER} Private and confidential.</p>
    </>
  );

  if (!assessment) {
    return [
      <>
        {front}
        {numbered(consultation)}
      </>,
      <>
        {numbered(last)}
        {foot}
      </>,
    ];
  }
  return [
    <>
      {front}
      <PartLabel>
        Part 1 · Your assessment{submittedAt && ` · ${formatDate(submittedAt)}`}
      </PartLabel>
      {numbered(profile)}
    </>,
    <>
      <PartLabel>Part 2 · Your consultation · {formatDate(visitDate)}</PartLabel>
      {numbered(consultation)}
    </>,
    <>
      {numbered(last)}
      {foot}
    </>,
  ];
}

function creditOffer({ credit }: NextStep, now: Date) {
  if (!credit) return undefined;
  const title = `${formatPrice(credit.remaining, credit.currency)} credited toward it`;
  if (!credit.expiresAt) return { title, detail: 'Taken off at checkout' };
  const days = daysUntil(credit.expiresAt, now);
  const left = days === 1 ? '1 day left' : `${days} days left`;
  return {
    title,
    detail: `Enroll by ${formatDay(credit.expiresAt)}${days > 0 ? ` · ${left}` : ''}`,
  };
}

type LoadedProps = {
  report: Report;
  assessment?: LatestAssessment;
  account: Account;
  file: ReportFile;
};

function LoadedDocument({ report, assessment, account, file }: LoadedProps) {
  const step = useNextStep(report);
  const now = useNow();

  return (
    <DocumentView
      info={{
        kind: assessment ? 'Full health report' : 'Consultation report',
        date: formatDate(report.visitDate),
        isReviewed: true,
      }}
      file={file}
      pages={reportPages({ report, assessment, account, step })}
      panel={
        <>
          {step && (
            <NextStepCard
              title={step.title}
              text={step.text}
              offer={now && creditOffer(step, now)}
              action={{ label: step.action, href: step.href }}
            />
          )}
          <div className={PANEL_CARD_CLASSES}>
            <AskQuestion {...questionAboutReport(report, assessment)} />
          </div>
          <AboutReport text={DISCLAIMER} />
        </>
      }
    />
  );
}

/** RP·05 and F11·B `/reports/:id/pdf`: a consultation's report as a document. */
export function ReportDocument({ reportId }: { reportId: string }) {
  const { account, data, isNotFound, failed, file } = useConsultationReport(reportId);

  if (!data || !account) {
    return (
      <DocumentFrame title="Your report">
        {isNotFound ? (
          <ReportNotFound kind="consultation" />
        ) : failed ? (
          <ReportError title="We couldn't load your report" query={failed} />
        ) : (
          <DocumentSkeleton />
        )}
      </DocumentFrame>
    );
  }
  return <LoadedDocument {...data} account={account} file={file} />;
}
