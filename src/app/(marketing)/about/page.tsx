import type { Metadata } from 'next';

import { ComingSoon } from '@/features/landing';

export const metadata: Metadata = {
  title: 'About',
  description:
    'Why Dr. Dieter started Reclaim, and how we help people understand their metabolism.',
};

// Placeholder so the header and footer links work until this page is built.
export default function AboutPage() {
  return <ComingSoon title="About" />;
}
