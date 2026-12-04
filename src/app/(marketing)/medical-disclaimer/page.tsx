import type { Metadata } from 'next';

import { MEDICAL_DISCLAIMER, LegalPage, MARKETING_ROUTES } from '@/features/landing';

export const metadata: Metadata = {
  title: MEDICAL_DISCLAIMER.title,
  description: MEDICAL_DISCLAIMER.intro,
};

export default function MedicalDisclaimerPage() {
  return <LegalPage doc={MEDICAL_DISCLAIMER} currentHref={MARKETING_ROUTES.medicalDisclaimer} />;
}
