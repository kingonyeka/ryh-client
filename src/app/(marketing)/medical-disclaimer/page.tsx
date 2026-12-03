import type { Metadata } from 'next';

import { ComingSoon } from '@/features/landing';

export const metadata: Metadata = {
  title: 'Medical disclaimer',
  description: "What our assessment, lessons and coaching can and can't do.",
};

// Placeholder so the header and footer links work until this page is built.
export default function MedicalDisclaimerPage() {
  return <ComingSoon title="Medical disclaimer" />;
}
