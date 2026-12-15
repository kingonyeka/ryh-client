import { api, apiBlob } from '@/lib/api-client';

import { reportListSchema, reportSchema } from './schemas';

// The member's published reports (api() sends their token).

const reportPath = (id: string) => `/reports/${encodeURIComponent(id)}`;

export async function getReports() {
  return reportListSchema.parse(await api<unknown>('/reports')).reports;
}

export async function getReport(id: string) {
  return reportSchema.parse(await api<unknown>(reportPath(id)));
}

export function downloadReportPdf(id: string) {
  return apiBlob(`${reportPath(id)}/pdf`);
}
