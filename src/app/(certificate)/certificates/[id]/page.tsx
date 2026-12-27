import type { Metadata } from 'next';

import { CertificateScreen } from '@/features/learning';

export const metadata: Metadata = { title: 'Certificate check' };

// CT·03–05. The address in the certificate emails, on LinkedIn and in "Copy link".
export default async function CertificatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CertificateScreen id={id} />;
}
