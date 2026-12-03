import type { Metadata } from 'next';

import { ComingSoon } from '@/features/landing';

export const metadata: Metadata = {
  title: 'Privacy policy',
  description: 'How Reclaim Your Health collects, uses and protects your information.',
};

// Placeholder so the header and footer links work until this page is built.
export default function PrivacyPage() {
  return <ComingSoon title="Privacy policy" />;
}
