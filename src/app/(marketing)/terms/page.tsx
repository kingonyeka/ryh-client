import type { Metadata } from 'next';

import { TERMS_OF_USE, LegalPage, MARKETING_ROUTES } from '@/features/landing';

export const metadata: Metadata = {
  title: TERMS_OF_USE.title,
  description: TERMS_OF_USE.intro,
};

export default function TermsPage() {
  return <LegalPage doc={TERMS_OF_USE} currentHref={MARKETING_ROUTES.terms} />;
}
