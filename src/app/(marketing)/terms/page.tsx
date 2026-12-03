import type { Metadata } from 'next';

import { ComingSoon } from '@/features/landing';

export const metadata: Metadata = {
  title: 'Terms of use',
  description: 'The agreement between you and Reclaim Your Health.',
};

// Placeholder so the header and footer links work until this page is built.
export default function TermsPage() {
  return <ComingSoon title="Terms of use" />;
}
