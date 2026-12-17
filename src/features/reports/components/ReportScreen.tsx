'use client';

import { useState } from 'react';

import { Button } from '@/components/ui/Button';
import type { LatestAssessment } from '@/features/assessment';
import { formatDate } from '@/lib/dates';

import { useNextStep } from '../hooks/useNextStep';
import type { ReportFile } from '../hooks/useReportFile';
import { useConsultationReport } from '../hooks/useReportPages';
import { questionAboutReport } from '../questions';
import type { Report } from '../schemas';
import { AskDialog } from './AskDialog';
import { FullReport } from './FullReport';
import { NextStepBand } from './NextStepBand';
import { ReportBar } from './ReportBar';
import { DISCLAIMER } from './ReportParts';
import { ReportError, ReportNotFound, ReportSkeleton } from './ReportStates';
import { ShortReport } from './ShortReport';

type ReportBodyProps = { report: Report; assessment?: LatestAssessment; file: ReportFile };

function ReportBody({ report, assessment, file }: ReportBodyProps) {
  const step = useNextStep(report);
  const [isAsking, setIsAsking] = useState(false);
  const ask = () => setIsAsking(true);

  return (
    <>
      {assessment ? (
        <>
          <ReportBar
            title="Full health report"
            date={formatDate(report.visitDate)}
            isReviewed
            file={file}
          />
          <FullReport report={report} assessment={assessment} />
          <div className="mt-6">
            {step ? (
              <NextStepBand step={step} onAsk={ask} />
            ) : (
              <Button variant="secondary" size="md" onClick={ask}>
                Ask a question
              </Button>
            )}
          </div>
          <p className="mt-7 text-caption text-muted">{DISCLAIMER}</p>
        </>
      ) : (
        <>
          <ShortReport report={report} step={step} file={file} onAsk={ask} />
          <p className="mx-auto mt-7 max-w-220 text-caption text-muted">{DISCLAIMER}</p>
        </>
      )}
      <AskDialog
        isOpen={isAsking}
        onClose={() => setIsAsking(false)}
        {...questionAboutReport(report, assessment)}
      />
    </>
  );
}

/**
 * `/reports/:id`: RP·04 for the visit that went through their latest assessment, P2·32 for every
 * other one.
 */
export function ReportScreen({ reportId }: { reportId: string }) {
  const { data, isNotFound, failed, file } = useConsultationReport(reportId);

  return (
    <main className="flex-1 px-6 pt-8 pb-10 md:px-8 lg:px-19.5">
      <div className="mx-auto w-full max-w-321">
        {!data && <h1 className="sr-only">Your report</h1>}
        {isNotFound ? (
          <ReportNotFound kind="consultation" />
        ) : failed ? (
          <ReportError title="We couldn't load your report" query={failed} />
        ) : data ? (
          <ReportBody {...data} file={file} />
        ) : (
          <ReportSkeleton />
        )}
      </div>
    </main>
  );
}
