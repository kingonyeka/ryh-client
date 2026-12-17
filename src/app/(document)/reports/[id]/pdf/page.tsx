import type { Metadata } from 'next';

import { ReportDocument } from '@/features/reports';

export const metadata: Metadata = { title: 'Your report' };

type PageProps = { params: Promise<{ id: string }> };

export default async function ReportDocumentPage({ params }: PageProps) {
  const { id } = await params;
  return <ReportDocument reportId={id} />;
}
