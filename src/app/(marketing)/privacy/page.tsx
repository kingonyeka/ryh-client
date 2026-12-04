import type { Metadata } from 'next';

import { LegalPage, MARKETING_ROUTES, PRIVACY_POLICY } from '@/features/landing';

export const metadata: Metadata = {
  title: PRIVACY_POLICY.title,
  description: PRIVACY_POLICY.intro,
};

export default function PrivacyPage() {
  return <LegalPage doc={PRIVACY_POLICY} currentHref={MARKETING_ROUTES.privacy} />;
}
