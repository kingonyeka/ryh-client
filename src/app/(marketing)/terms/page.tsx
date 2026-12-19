import type { Metadata } from 'next';

import { LegalPage, loadLegalDoc, MARKETING_ROUTES } from '@/features/landing';

// The admin app's page when it's published there, our own copy otherwise.
export async function generateMetadata(): Promise<Metadata> {
  const doc = await loadLegalDoc('terms');
  return { title: doc.title, description: doc.intro };
}

export default async function TermsPage() {
  const doc = await loadLegalDoc('terms');
  return <LegalPage doc={doc} currentHref={MARKETING_ROUTES.terms} />;
}
