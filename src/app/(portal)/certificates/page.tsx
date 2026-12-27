import type { Metadata } from 'next';

import { CertificatesScreen } from '@/features/learning';

export const metadata: Metadata = { title: 'Your certificates' };

// CT·01/02: "View all" and "How to earn" on Learn come here.
export default function CertificatesPage() {
  return <CertificatesScreen />;
}
