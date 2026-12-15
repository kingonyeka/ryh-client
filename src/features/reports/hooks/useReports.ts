'use client';

import { useMutation, useQuery } from '@tanstack/react-query';

import { saveFile } from '@/lib/save-file';

import { downloadReportPdf, getReport, getReports } from '../api';

export const REPORTS_QUERY_KEY = ['reports'] as const;
const FALLBACK_FILENAME = 'Reclaim-report.pdf';

export function useReports(isEnabled = true) {
  return useQuery({ queryKey: REPORTS_QUERY_KEY, queryFn: getReports, enabled: isEnabled });
}

export function useReport(id: string | undefined) {
  return useQuery({
    queryKey: [...REPORTS_QUERY_KEY, id ?? ''],
    queryFn: () => getReport(id ?? ''),
    enabled: Boolean(id),
  });
}

/** "Download PDF": fetched with the token, then saved under the API's name. */
export function useDownloadReport(id: string) {
  return useMutation({
    mutationFn: async () => {
      const { blob, filename } = await downloadReportPdf(id);
      saveFile(blob, filename ?? FALLBACK_FILENAME);
    },
  });
}
