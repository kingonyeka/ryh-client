import type { Metadata } from 'next';

import { ReportScreen } from '@/features/reports';

export const metadata: Metadata = { title: 'Your report' };

type PageProps = { params: Promise<{ id: string }> };

export default async function ReportPage({ params }: PageProps) {
  const { id } = await params;
  return <ReportScreen reportId={id} />;
}
