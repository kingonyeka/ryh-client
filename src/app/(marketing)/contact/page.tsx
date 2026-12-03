import type { Metadata } from 'next';

import { ComingSoon } from '@/features/landing';

export const metadata: Metadata = {
  title: 'Contact us',
  description:
    'Questions about a consultation, the 12-week coaching program or a course? Talk to the Reclaim team.',
};

// Placeholder so the header and footer links work until this page is built.
export default function ContactPage() {
  return <ComingSoon title="Contact us" />;
}
