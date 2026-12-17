'use client';

import { downloadProfilePdf, useLatestAssessment } from '@/features/assessment';
import { useRequireAccount } from '@/hooks/useRequireAccount';
import { getErrorCode } from '@/lib/api-client';

import { downloadReportPdf } from '../api';
import { ASSESSMENT_REPORT_HREF, reportHref } from '../links';
import { assessmentBehind, firstReportAfter } from '../report-list';
import { useReportFile } from './useReportFile';
import { useReport, useReports } from './useReports';

/** Not published, not theirs, or an address that isn't a report's. */
const NOT_FOUND_CODES: readonly (string | undefined)[] = ['report_not_found', 'validation_failed'];

/** One consultation's report, with the assessment it went through if it's the first since. */
export function useConsultationReport(id: string) {
  const account = useRequireAccount(reportHref(id));
  const isMember = Boolean(account.data);
  const report = useReport(isMember ? id : undefined);
  const reports = useReports(isMember);
  const latest = useLatestAssessment(isMember);
  const file = useReportFile({
    getFile: () => downloadReportPdf(id),
    fallbackName: 'Reclaim-report.pdf',
  });

  // Without the list or the assessment the report still opens, as the shorter version.
  const isReady = report.isSuccess && !reports.isLoading && !latest.isLoading;
  const failed = [account, report].find((query) => query.isLoadingError);

  return {
    account: account.data,
    data: isReady
      ? {
          report: report.data,
          assessment: assessmentBehind(report.data, reports.data ?? [], latest.data),
        }
      : undefined,
    isNotFound: NOT_FOUND_CODES.includes(getErrorCode(report.error)),
    failed,
    file,
  };
}

/** The member's latest assessment, and the report of the visit that went through it. */
export function useAssessmentReport() {
  const account = useRequireAccount(ASSESSMENT_REPORT_HREF);
  const isMember = Boolean(account.data);
  const latest = useLatestAssessment(isMember);
  const reports = useReports(isMember);
  const file = useReportFile({
    getFile: () => downloadProfilePdf(latest.data?.assessment.id ?? ''),
    fallbackName: 'reclaim-assessment.pdf',
  });

  return {
    account: account.data,
    data:
      latest.data && !reports.isLoading
        ? {
            latest: latest.data,
            reviewedIn: firstReportAfter(latest.data, reports.data ?? []),
          }
        : undefined,
    isNotFound: latest.data === null,
    failed: [account, latest].find((query) => query.isLoadingError),
    file,
  };
}
