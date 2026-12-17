'use client';

import { LockIcon } from '@/components/ui/icons';
import type { LatestAssessment } from '@/features/assessment';
import { AskQuestion } from '@/features/messages';
import type { Account } from '@/lib/auth';
import { formatDate } from '@/lib/dates';

import { CREDIT_DAYS, useFitPrice } from '../../hooks/useFitPrice';
import { useAssessmentReport } from '../../hooks/useReportPages';
import { BOOK_FIT_HREF, documentHref, reportHref } from '../../links';
import { questionAboutAssessment } from '../../questions';
import { ReportError, ReportNotFound } from '../ReportStates';
import { DocumentFrame } from './DocumentFrame';
import { DocumentSkeleton } from './DocumentSkeleton';
import { DocumentView } from './DocumentView';
import { answerRows, DriversTable, ResultBox } from './ProfileSections';
import { SheetSection, SheetTable, SheetTitle } from './Sheet';
import { AboutReport, NextStepCard, PANEL_CARD_CLASSES } from './SidePanel';

const KIND = 'Health assessment summary';
const ADDED_LATER = [
  "Dr. Dieter's review of your drivers",
  'Your measurements and safe targets',
  'A personal plan for food, movement and sleep',
  'Your recommended next step',
];

type AssessmentPagesInput = { latest: LatestAssessment; account: Account; isReviewed: boolean };

function assessmentPages({ latest, account, isReviewed }: AssessmentPagesInput) {
  const { assessment, profile } = latest;
  const { primaryGoal, readiness, measurements } = profile;
  const meta = [
    { label: 'Patient', value: account.fullName },
    ...(measurements?.age ? [{ label: 'Age', value: String(measurements.age) }] : []),
    ...(assessment.submittedAt
      ? [{ label: 'Date', value: formatDate(assessment.submittedAt) }]
      : []),
    { label: 'Assessment', value: `${profile.answered} of ${profile.total} answered` },
  ];
  const goals = [
    { label: 'Primary goal', value: primaryGoal?.label ?? 'Not answered' },
    {
      label: 'Readiness',
      value: readiness ? `${readiness.label} · ${readiness.score} of 5` : 'Asked on your call',
    },
  ];

  return [
    <>
      <SheetTitle
        title="Your assessment summary"
        intro={
          isReviewed
            ? 'Your answers and what they show, reviewed with Dr. Dieter.'
            : 'What your answers show. Not yet reviewed by a doctor.'
        }
        meta={meta}
      />
      {!isReviewed && (
        <div className="flex items-center gap-4 rounded-lg bg-warning-subtle p-5">
          <LockIcon className="size-6 text-warning-strong" />
          <div>
            <p className="text-body-md font-semibold text-heading">
              Not yet reviewed by Dr. Dieter
            </p>
            <p className="text-caption text-foreground">
              Book a consultation to add a review, your measurements and a personal plan to this
              report.
            </p>
          </div>
        </div>
      )}
      <SheetSection number={1} title="Your result">
        <ResultBox profile={profile} />
      </SheetSection>
      <SheetSection number={2} title="What stands out">
        <DriversTable profile={profile} isReviewed={isReviewed} />
      </SheetSection>
    </>,
    <>
      <SheetSection number={3} title="Your answers">
        <SheetTable rows={answerRows(profile)} />
      </SheetSection>
      <SheetSection number={4} title="Your goal & readiness">
        <SheetTable rows={goals} />
      </SheetSection>
      {!isReviewed && (
        <section
          aria-labelledby="added-later"
          className="break-inside-avoid rounded-lg border border-dashed border-subtle p-6"
        >
          <h2
            id="added-later"
            className="flex items-center gap-3 text-body-md font-semibold text-heading"
          >
            <LockIcon />
            Added after your consultation
          </h2>
          <ul className="mt-3 flex flex-col gap-3 text-body-compact text-muted">
            {ADDED_LATER.map((item) => (
              <li key={item} className="flex items-center gap-3">
                <LockIcon className="size-4" />
                {item}
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="border-t border-border pt-6 text-caption text-muted">
        An educational profile based on your answers. It is not a diagnosis or a prescription.
        Reclaim Your Health · Private and confidential.
      </p>
    </>,
  ];
}

/** RP·03 `/reports/assessment/pdf`: the assessment as a document. */
export function AssessmentDocument() {
  const { account, data, isNotFound, failed, file } = useAssessmentReport();
  const price = useFitPrice();

  if (!data || !account) {
    return (
      <DocumentFrame title={KIND}>
        {isNotFound ? (
          <ReportNotFound kind="assessment" />
        ) : failed ? (
          <ReportError title="We couldn't load your assessment" query={failed} />
        ) : (
          <DocumentSkeleton />
        )}
      </DocumentFrame>
    );
  }

  const { latest, reviewedIn } = data;
  const isReviewed = Boolean(reviewedIn);
  const { submittedAt, reference } = latest.assessment;
  const date = submittedAt ? formatDate(submittedAt) : '';

  return (
    <DocumentView
      info={{ kind: KIND, date, isReviewed, reference }}
      file={file}
      pages={assessmentPages({ latest, account, isReviewed })}
      panel={
        <>
          {reviewedIn ? (
            <NextStepCard
              title="Full report"
              text="Dr. Dieter went through this with you and wrote your full report."
              action={{ label: 'Open it', href: documentHref(reportHref(reviewedIn.id)) }}
            />
          ) : (
            <NextStepCard
              title="Book your call"
              text="Dr. Dieter reviews this profile with you and completes your report."
              offer={{
                title: ['30-min video', price].filter(Boolean).join(' · '),
                detail: `Off the Reset within ${CREDIT_DAYS} days`,
              }}
              action={{ label: 'Book a consultation', href: BOOK_FIT_HREF }}
            />
          )}
          <div className={PANEL_CARD_CLASSES}>
            <AskQuestion {...questionAboutAssessment(latest)} />
          </div>
          <AboutReport
            text={`Made from your answers${date && ` on ${date}`}.${isReviewed ? '' : ' Not yet reviewed by a doctor.'} It is not a diagnosis.`}
          />
        </>
      }
    />
  );
}
